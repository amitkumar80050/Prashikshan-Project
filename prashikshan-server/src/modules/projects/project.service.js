const Project = require('../../models/Project');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');
const github = require('../../utils/github');

function findTaskOrThrow(project, taskId) {
  const task = project.tasks.id(taskId);
  if (!task) throw ApiError.notFound('Task not found');
  return task;
}

// ---- Project CRUD -----------------------------------------------------------

exports.createProject = async (payload, createdBy) => {
  return Project.create({ ...payload, createdBy });
};

exports.listProjects = async (reqQuery, tenantFilter = {}) => {
  const { items, meta } = await buildQuery(Project, { ...reqQuery, ...tenantFilter }, {
    searchFields: ['title', 'description'],
  });
  return { items, meta };
};

exports.getProjectById = async (projectId) => {
  const project = await Project.findById(projectId)
    .populate('mentorId', 'userId expertise')
    .populate('teamMemberIds', 'userId rollNumber department')
    .populate('tasks.assigneeId', 'userId rollNumber');
  if (!project) throw ApiError.notFound('Project not found');
  return project;
};

exports.updateProject = async (projectId, tenantFilter, payload) => {
  const project = await Project.findOneAndUpdate({ _id: projectId, ...tenantFilter }, payload, { new: true });
  if (!project) throw ApiError.notFound('Project not found');
  return project;
};

exports.deleteProject = async (projectId, tenantFilter, userId) => {
  const project = await Project.findOne({ _id: projectId, ...tenantFilter });
  if (!project) throw ApiError.notFound('Project not found');
  await project.softDelete(userId);
};

// ---- Team management ---------------------------------------------------------

exports.addTeamMember = async (projectId, studentId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  if (project.teamMemberIds.some((id) => id.toString() === studentId)) {
    throw ApiError.conflict('Student is already on this project');
  }
  project.teamMemberIds.push(studentId);
  await project.save();
  return project;
};

exports.removeTeamMember = async (projectId, studentId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  project.teamMemberIds = project.teamMemberIds.filter((id) => id.toString() !== studentId);
  await project.save();
  return project;
};

// ---- Milestones ---------------------------------------------------------------

exports.addMilestone = async (projectId, payload) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  project.milestones.push(payload);
  await project.save();
  return project;
};

exports.updateMilestone = async (projectId, milestoneId, payload) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  const milestone = project.milestones.id(milestoneId);
  if (!milestone) throw ApiError.notFound('Milestone not found');
  Object.assign(milestone, payload);
  await project.save();
  return project;
};

exports.deleteMilestone = async (projectId, milestoneId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  project.milestones.id(milestoneId).deleteOne();
  await project.save();
  return project;
};

// ---- Kanban tasks --------------------------------------------------------------

exports.createTask = async (projectId, payload) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');

  const columnTasks = project.tasks.filter((t) => t.status === (payload.status || 'todo'));
  const order = payload.order ?? columnTasks.length;

  project.tasks.push({ ...payload, order });
  await project.save();
  return project;
};

exports.updateTask = async (projectId, taskId, payload) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  const task = findTaskOrThrow(project, taskId);
  Object.assign(task, payload);
  await project.save();
  return project;
};

/**
 * Dedicated move endpoint for the Kanban board's drag-and-drop: updates
 * only status + order, and re-indexes the destination column so no two
 * tasks share the same order value (kept simple — full re-sequencing on
 * every move, fine at this scale).
 */
exports.moveTask = async (projectId, taskId, { status, order }) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  const task = findTaskOrThrow(project, taskId);

  task.status = status;
  task.order = order;

  const columnTasks = project.tasks
    .filter((t) => t.status === status && t._id.toString() !== taskId)
    .sort((a, b) => a.order - b.order);
  columnTasks.splice(order, 0, task);
  columnTasks.forEach((t, index) => {
    t.order = index;
  });

  await project.save();
  return project;
};

exports.deleteTask = async (projectId, taskId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  project.tasks.id(taskId).deleteOne();
  await project.save();
  return project;
};

// ---- Comments & attachments -----------------------------------------------------

exports.addComment = async (projectId, taskId, text, byUserId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  const task = findTaskOrThrow(project, taskId);
  task.comments.push({ text, byUserId });
  await project.save();
  return project;
};

exports.addAttachment = async (projectId, taskId, attachment) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  const task = findTaskOrThrow(project, taskId);
  task.attachments.push(attachment);
  await project.save();
  return project;
};

// ---- GitHub integration ------------------------------------------------------------

exports.getGithubSummary = async (projectId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  if (!project.githubOwner || !project.githubRepo) {
    throw ApiError.badRequest('This project has no linked GitHub repository');
  }

  const [repoInfo, commits, contributors] = await Promise.all([
    github.getRepoInfo(project.githubOwner, project.githubRepo),
    github.getCommits(project.githubOwner, project.githubRepo, { per_page: 10 }),
    github.getContributors(project.githubOwner, project.githubRepo),
  ]);

  return {
    name: repoInfo.full_name,
    description: repoInfo.description,
    stars: repoInfo.stargazers_count,
    openIssues: repoInfo.open_issues_count,
    defaultBranch: repoInfo.default_branch,
    lastPushedAt: repoInfo.pushed_at,
    recentCommits: commits.map((c) => ({
      sha: c.sha.slice(0, 7),
      message: c.commit.message,
      author: c.commit.author.name,
      date: c.commit.author.date,
    })),
    contributors: contributors.map((c) => ({ username: c.login, avatarUrl: c.avatar_url, commits: c.contributions })),
  };
};