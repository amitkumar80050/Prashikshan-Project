const Project = require('../../models/Project');
const ProjectApplication = require('../../models/ProjectApplication');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const github = require('../../utils/github');
const cloudinary = require('../../utils/cloudinary');
const notificationService = require('../notifications/notification.service');
const auditLogger = require('../../utils/auditLogger');
const logger = require('../../config/logger');

const MANAGER_ROLES = new Set(['company_hr', 'recruiter', 'college_admin', 'placement_officer', 'super_admin', 'mentor', 'trainer']);
const STATUS_TRANSITIONS = {
  draft: ['open', 'cancelled'],
  open: ['in_progress', 'on_hold', 'cancelled'],
  in_progress: ['review', 'on_hold', 'cancelled'],
  review: ['in_progress', 'completed', 'on_hold'],
  on_hold: ['open', 'in_progress', 'cancelled'],
  completed: [],
  cancelled: [],
  submitted: ['review', 'in_progress'],
  reviewed: ['completed', 'in_progress'],
};

const idOf = (value) => (value && value._id ? value._id.toString() : value?.toString());

function parseGithubUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const clean = rawUrl.trim();
  if (!clean) return null;

  const match = clean.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (!match) return null;

  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, '');
  return {
    owner,
    repo,
    url: `https://github.com/${owner}/${repo}`,
  };
}

function findTaskOrThrow(project, taskId) {
  const task = project.tasks.id(taskId);
  if (!task) throw ApiError.notFound('Task not found');
  return task;
}

function getProjectOrThrow(projectId) {
  return Project.findOne({ _id: projectId, isDeleted: { $ne: true } });
}

function ownsProject(project, user) {
  const userId = idOf(user);
  return idOf(project.owner) === userId || idOf(project.createdBy) === userId;
}

function isProjectManager(project, user) {
  if (!user || !MANAGER_ROLES.has(user.role)) return false;
  if (user.role === 'super_admin') return true;
  if (ownsProject(project, user)) return true;
  if (user.role === 'mentor') return idOf(project.mentorId) === idOf(user);
  if (['college_admin', 'placement_officer', 'trainer'].includes(user.role)) {
    return !!user.college && idOf(project.collegeId) === idOf(user.college);
  }
  if (['company_hr', 'recruiter'].includes(user.role)) {
    return !!user.company && idOf(project.companyId) === idOf(user.company);
  }
  return false;
}

function isTeamMember(project, user) {
  return project.teamMemberIds.some((memberId) => idOf(memberId) === idOf(user));
}

async function loadProject(projectId) {
  const project = await getProjectOrThrow(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  return project;
}

exports.assertWorkspaceAccess = async (projectId, user) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
};

function requireManager(project, user) {
  if (!isProjectManager(project, user)) throw ApiError.forbidden('Only the project owner or an authorized project manager can do this');
}

function requireWorkspaceAccess(project, user) {
  if (!isProjectManager(project, user) && !isTeamMember(project, user)) {
    throw ApiError.forbidden('Project workspace access is limited to project members');
  }
}

function requireVersion(project, expectedUpdatedAt) {
  if (expectedUpdatedAt && new Date(expectedUpdatedAt).getTime() !== new Date(project.updatedAt).getTime()) {
    throw ApiError.conflict('The project changed since you opened it. Refresh the workspace and try again.');
  }
}

async function saveProject(project) {
  try {
    await project.save();
  } catch (error) {
    if (error.name === 'VersionError') {
      throw ApiError.conflict('The project changed while you were editing it. Refresh the workspace and try again.');
    }
    throw error;
  }
  return project;
}

async function notifyUsers(userIds, notification) {
  const recipients = [...new Set(userIds.map(idOf).filter(Boolean))].filter((id) => id !== idOf(notification.actor));
  await Promise.all(recipients.map(async (recipient) => {
    try {
      await notificationService.create({ recipient, ...notification });
    } catch (error) {
      logger.error(`Project notification failed for user ${recipient}: ${error.message}`);
    }
  }));
}

function projectParticipants(project) {
  return [project.owner, project.mentorId, ...project.teamMemberIds].filter(Boolean);
}

function publicProjectView(project) {
  const data = project.toObject();
  data.tasks = [];
  data.milestones = [];
  data.files = [];
  data.teamMemberIds = [];
  data.statusHistory = [];
  delete data.evaluation;
  return data;
}

function signProjectFiles(project) {
  const sign = (file) => {
    if (file.publicId) file.url = cloudinary.getDeliveryUrl(file.publicId, file.resourceType || 'raw');
  };
  project.files.forEach(sign);
  project.tasks.forEach((task) => task.attachments.forEach(sign));
}

// ---- Marketplace and project lifecycle --------------------------------------

exports.createProject = async (payload, user) => {
  if (!MANAGER_ROLES.has(user.role)) throw ApiError.forbidden('You are not allowed to publish projects');
  const ownerId = idOf(user);
  const fields = [
    'title', 'description', 'mentorId', 'skills', 'durationWeeks', 'teamSize',
    'difficulty', 'startDate', 'deadline', 'category', 'githubRepoUrl', 'status',
  ];
  const projectFields = {};
  fields.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(payload, key)) projectFields[key] = payload[key];
  });
  if (projectFields.startDate && projectFields.deadline && projectFields.deadline < projectFields.startDate) {
    throw ApiError.badRequest('Deadline must be on or after the start date');
  }
  const rawRepoUrl = typeof projectFields.githubRepoUrl === 'string' ? projectFields.githubRepoUrl.trim() : '';
  if (rawRepoUrl) {
    const parsed = parseGithubUrl(rawRepoUrl);
    if (!parsed) {
      throw ApiError.badRequest('GitHub URL must point to a valid repository on github.com (e.g. https://github.com/owner/repository)');
    }
    projectFields.githubRepoUrl = parsed.url;
    projectFields.githubOwner = parsed.owner;
    projectFields.githubRepo = parsed.repo;
  } else {
    projectFields.githubRepoUrl = undefined;
    projectFields.githubOwner = undefined;
    projectFields.githubRepo = undefined;
  }
  const project = await Project.create({
    ...projectFields,
    owner: ownerId,
    createdBy: ownerId,
    companyId: user.company || undefined,
    collegeId: user.college || undefined,
    status: payload.status || 'open',
    statusHistory: [{ to: payload.status || 'open', changedBy: ownerId }],
  });
  await auditLogger.logAction({
    actor: ownerId,
    action: 'project_created',
    targetType: 'Project',
    targetId: project._id,
    metadata: { title: project.title },
  });
  return project;
};

exports.listProjects = async (reqQuery, user) => {
  const page = Math.max(1, Number.parseInt(reqQuery.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(reqQuery.limit, 10) || 20));
  const filter = { isDeleted: { $ne: true } };
  const isStudent = user.role === 'student';

  if (reqQuery.status) filter.status = reqQuery.status;
  if (reqQuery.difficulty) filter.difficulty = reqQuery.difficulty;
  if (reqQuery.search) {
    const search = String(reqQuery.search).trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { skills: { $regex: search, $options: 'i' } },
    ];
  }

  if (isStudent) {
    filter.$and = [
      { $or: [{ status: 'open' }, { owner: idOf(user) }, { teamMemberIds: idOf(user) }] },
    ];
  } else if (user.role === 'company_hr' || user.role === 'recruiter') {
    if (user.company) filter.companyId = user.company;
    else filter.owner = idOf(user);
  } else if (['college_admin', 'placement_officer', 'trainer'].includes(user.role)) {
    if (user.college) filter.collegeId = user.college;
    else filter.owner = idOf(user);
  } else if (user.role === 'mentor') {
    filter.$and = [{ $or: [{ owner: idOf(user) }, { mentorId: idOf(user) }] }];
  }

  const sortField = ['createdAt', 'deadline', 'title'].includes(reqQuery.sortBy) ? reqQuery.sortBy : 'createdAt';
  const sortDirection = reqQuery.sortOrder === 'asc' ? 1 : -1;
  const [items, total] = await Promise.all([
    Project.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('owner', 'firstName lastName profile.avatar')
      .populate('mentorId', 'firstName lastName profile.avatar'),
    Project.countDocuments(filter),
  ]);
  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

exports.getProjectById = async (projectId, user) => {
  const project = await Project.findOne({ _id: projectId, isDeleted: { $ne: true } })
    .populate('owner', 'firstName lastName profile.avatar')
    .populate('mentorId', 'firstName lastName profile.avatar')
    .populate('teamMemberIds', 'firstName lastName email profile.avatar role')
    .populate('tasks.assigneeId', 'firstName lastName profile.avatar')
    .populate('tasks.comments.byUserId', 'firstName lastName profile.avatar');
  if (!project) throw ApiError.notFound('Project not found');
  if (isProjectManager(project, user) || isTeamMember(project, user)) {
    signProjectFiles(project);
    return project;
  }
  if (project.status !== 'open') throw ApiError.forbidden('This project is not available in the marketplace');
  return publicProjectView(project);
};

exports.updateProject = async (projectId, user, payload) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  const { status, expectedUpdatedAt, ...updates } = payload;
  requireVersion(project, expectedUpdatedAt);
  const allowed = ['title', 'description', 'skills', 'durationWeeks', 'teamSize', 'difficulty', 'startDate', 'deadline', 'category', 'githubRepoUrl', 'mentorId'];
  allowed.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(updates, key)) project[key] = updates[key];
  });
  if (project.teamSize < project.teamMemberIds.length) {
    throw ApiError.conflict('Team size cannot be lower than the number of current members');
  }
  if (project.startDate && project.deadline && project.deadline < project.startDate) {
    throw ApiError.badRequest('Deadline must be on or after the start date');
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'githubRepoUrl')) {
    const rawRepoUrl = typeof updates.githubRepoUrl === 'string' ? updates.githubRepoUrl.trim() : '';
    if (rawRepoUrl) {
      const parsed = parseGithubUrl(rawRepoUrl);
      if (!parsed) {
        throw ApiError.badRequest('GitHub URL must point to a valid repository on github.com (e.g. https://github.com/owner/repository)');
      }
      project.githubRepoUrl = parsed.url;
      project.githubOwner = parsed.owner;
      project.githubRepo = parsed.repo;
    } else {
      project.githubRepoUrl = undefined;
      project.githubOwner = undefined;
      project.githubRepo = undefined;
    }
  }
  if (status && status !== project.status) {
    if (!STATUS_TRANSITIONS[project.status]?.includes(status)) {
      throw ApiError.badRequest(`Project status cannot change from ${project.status} to ${status}`);
    }
    project.statusHistory.push({ from: project.status, to: status, changedBy: idOf(user) });
    project.status = status;
  }
  await saveProject(project);
  if (status) {
    await auditLogger.logAction({
      actor: idOf(user),
      action: 'project_status_changed',
      targetType: 'Project',
      targetId: project._id,
      metadata: { from: project.statusHistory.at(-1)?.from, to: status },
    });
    await notifyUsers(projectParticipants(project), {
      actor: idOf(user),
      type: 'system',
      title: 'Project status updated',
      body: `${project.title} moved to ${String(status).replaceAll('_', ' ')}.`,
      link: `/projects/${project._id}`,
    });
  }
  return project;
};

exports.deleteProject = async (projectId, user) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  project.isDeleted = true;
  project.deletedBy = idOf(user);
  await saveProject(project);
  await auditLogger.logAction({
    actor: idOf(user),
    action: 'project_deleted',
    targetType: 'Project',
    targetId: project._id,
  });
};

// ---- Applications and team formation ----------------------------------------

exports.applyToProject = async (projectId, user, { coverLetter = '', skills = [] }) => {
  if (user.role !== 'student') throw ApiError.forbidden('Only students can apply to projects');
  const project = await loadProject(projectId);
  if (project.status !== 'open') throw ApiError.conflict('This project is no longer accepting applications');
  if (project.deadline && new Date(project.deadline).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0)) {
    throw ApiError.conflict('The application deadline has passed');
  }
  if (idOf(project.owner) === idOf(user) || isTeamMember(project, user)) {
    throw ApiError.conflict('You are already part of this project');
  }
  const existing = await ProjectApplication.findOne({ projectId, studentId: idOf(user) });
  if (existing && existing.status !== 'withdrawn') throw ApiError.conflict('You have already applied to this project');
  let application;
  if (existing) {
    application = await ProjectApplication.findByIdAndUpdate(
      existing._id,
      { coverLetter, skills, status: 'pending', reviewedBy: null, reviewedAt: null },
      { new: true, runValidators: true }
    );
  } else {
    try {
      application = await ProjectApplication.create({ projectId, studentId: idOf(user), coverLetter, skills });
    } catch (error) {
      if (error.code === 11000) throw ApiError.conflict('You have already applied to this project');
      throw error;
    }
  }
  await notifyUsers([project.owner, project.mentorId], {
    actor: idOf(user),
    type: 'application_update',
    title: 'New project application',
    body: `${user.firstName} ${user.lastName} applied to ${project.title}.`,
    link: `/projects/${project._id}`,
  });
  return application;
};

exports.listApplications = async (projectId, user) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  return ProjectApplication.find({ projectId })
    .sort({ createdAt: -1 })
    .populate('studentId', 'firstName lastName email profile.avatar');
};

exports.reviewApplication = async (projectId, applicationId, user, status) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  if (!['accepted', 'rejected'].includes(status)) throw ApiError.badRequest('Application status must be accepted or rejected');
  const application = await ProjectApplication.findOne({ _id: applicationId, projectId });
  if (!application) throw ApiError.notFound('Application not found');
  if (application.status !== 'pending') throw ApiError.conflict('This application has already been reviewed');
  if (status === 'accepted' && project.teamMemberIds.length >= project.teamSize) {
    throw ApiError.conflict('The project team is already full');
  }
  const reviewedAt = new Date();
  const reviewedApplication = await ProjectApplication.findOneAndUpdate(
    { _id: applicationId, projectId, status: 'pending' },
    { $set: { status, reviewedBy: idOf(user), reviewedAt } },
    { new: true, runValidators: true }
  );
  if (!reviewedApplication) throw ApiError.conflict('This application has already been reviewed');
  if (status === 'accepted') {
    project.teamMemberIds.push(application.studentId);
    if (project.status === 'open') {
      project.statusHistory.push({ from: 'open', to: 'in_progress', changedBy: idOf(user) });
      project.status = 'in_progress';
    }
    try {
      await saveProject(project);
    } catch (error) {
      await ProjectApplication.updateOne(
        { _id: applicationId, status: 'accepted', reviewedBy: idOf(user) },
        { $set: { status: 'pending', reviewedBy: null, reviewedAt: null } }
      );
      throw error;
    }
  }
  await notificationService.create({
    recipient: reviewedApplication.studentId,
    type: 'application_update',
    title: status === 'accepted' ? 'You joined a project team' : 'Project application update',
    body: status === 'accepted'
      ? `Your application to ${project.title} was accepted.`
      : `Your application to ${project.title} was not selected.`,
    link: `/projects/${project._id}`,
  });
  await auditLogger.logAction({
    actor: idOf(user),
    action: `project_application_${status}`,
    targetType: 'ProjectApplication',
    targetId: reviewedApplication._id,
    metadata: { projectId: project._id, studentId: reviewedApplication.studentId },
  });
  return reviewedApplication;
};

exports.withdrawApplication = async (projectId, user) => {
  const application = await ProjectApplication.findOne({ projectId, studentId: idOf(user), status: 'pending' });
  if (!application) throw ApiError.notFound('Pending application not found');
  application.status = 'withdrawn';
  await application.save();
  return application;
};

exports.getMyApplication = async (projectId, user) => ProjectApplication.findOne({ projectId, studentId: idOf(user) });

exports.addTeamMember = async (projectId, user, studentId) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  if (project.teamMemberIds.length >= project.teamSize) throw ApiError.conflict('The project team is already full');
  if (project.teamMemberIds.some((memberId) => idOf(memberId) === studentId)) {
    throw ApiError.conflict('Student is already on this project');
  }
  const student = await User.findOne({ _id: studentId, role: 'student', isActive: true });
  if (!student) throw ApiError.notFound('Active student not found');
  project.teamMemberIds.push(studentId);
  await saveProject(project);
  return project;
};

exports.removeTeamMember = async (projectId, user, studentId) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  project.teamMemberIds = project.teamMemberIds.filter((memberId) => idOf(memberId) !== studentId);
  project.tasks.forEach((task) => {
    if (idOf(task.assigneeId) === studentId) task.assigneeId = null;
  });
  await saveProject(project);
  await ProjectApplication.updateOne(
    { projectId, studentId, status: 'accepted' },
    { $set: { status: 'withdrawn', reviewedBy: idOf(user), reviewedAt: new Date() } }
  );
  return project;
};

// ---- Milestones ---------------------------------------------------------------

exports.addMilestone = async (projectId, user, payload) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  project.milestones.push(payload);
  await saveProject(project);
  await notifyUsers(projectParticipants(project), {
    actor: idOf(user), type: 'system', title: 'New project milestone',
    body: `${payload.title} was added to ${project.title}.`, link: `/projects/${project._id}`,
  });
  return project;
};

exports.updateMilestone = async (projectId, milestoneId, user, payload) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  const milestone = project.milestones.id(milestoneId);
  if (!milestone) throw ApiError.notFound('Milestone not found');
  Object.assign(milestone, payload);
  if (payload.status === 'done') milestone.completedAt = new Date();
  else if (payload.status) milestone.completedAt = undefined;
  await saveProject(project);
  if (payload.status === 'done') {
    await notifyUsers(projectParticipants(project), {
      actor: idOf(user),
      type: 'system',
      title: 'Project milestone completed',
      body: `${milestone.title} in ${project.title} is complete.`,
      link: `/projects/${project._id}`,
    });
  }
  return project;
};

exports.deleteMilestone = async (projectId, milestoneId, user) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  const milestone = project.milestones.id(milestoneId);
  if (!milestone) throw ApiError.notFound('Milestone not found');
  milestone.deleteOne();
  await saveProject(project);
  return project;
};

// ---- Kanban tasks --------------------------------------------------------------

exports.createTask = async (projectId, user, payload) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  if (payload.assigneeId && !project.teamMemberIds.some((memberId) => idOf(memberId) === payload.assigneeId)) {
    throw ApiError.badRequest('Task assignee must be a member of this project');
  }
  const column = payload.status || 'todo';
  const columnTasks = project.tasks.filter((task) => task.status === column);
  project.tasks.push({ ...payload, order: payload.order ?? columnTasks.length });
  await saveProject(project);
  if (payload.assigneeId) {
    await notificationService.create({
      recipient: payload.assigneeId,
      type: 'system',
      title: 'You were assigned a project task',
      body: `${payload.title} in ${project.title}.`,
      link: `/projects/${project._id}`,
    });
  }
  return project;
};

exports.updateTask = async (projectId, taskId, user, payload) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  const task = findTaskOrThrow(project, taskId);
  requireVersion(project, payload.expectedUpdatedAt);
  const allowed = ['title', 'description', 'priority', 'assigneeId', 'dueDate'];
  const updates = {};
  allowed.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(payload, key)) updates[key] = payload[key];
  });
  if (updates.assigneeId && !project.teamMemberIds.some((memberId) => idOf(memberId) === updates.assigneeId)) {
    throw ApiError.badRequest('Task assignee must be a member of this project');
  }
  Object.assign(task, updates);
  await saveProject(project);
  if (updates.assigneeId) {
    await notificationService.create({
      recipient: updates.assigneeId,
      type: 'system',
      title: 'You were assigned a project task',
      body: `${task.title} in ${project.title}.`,
      link: `/projects/${project._id}`,
    });
  }
  return project;
};

exports.moveTask = async (projectId, taskId, user, { status, order, expectedUpdatedAt }) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  requireVersion(project, expectedUpdatedAt);
  const task = findTaskOrThrow(project, taskId);
  task.status = status;
  const columnTasks = project.tasks
    .filter((item) => item.status === status && idOf(item) !== taskId)
    .sort((a, b) => a.order - b.order);
  columnTasks.splice(Math.min(order, columnTasks.length), 0, task);
  columnTasks.forEach((item, index) => { item.order = index; });
  const completedTasks = project.tasks.filter((item) => item.status === 'done').length;
  project.progress = project.tasks.length ? Math.round((completedTasks / project.tasks.length) * 100) : 0;
  await saveProject(project);
  return project;
};

exports.deleteTask = async (projectId, taskId, user) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  const task = project.tasks.id(taskId);
  if (!task) throw ApiError.notFound('Task not found');
  task.deleteOne();
  const completedTasks = project.tasks.filter((item) => item.status === 'done').length;
  project.progress = project.tasks.length ? Math.round((completedTasks / project.tasks.length) * 100) : 0;
  await saveProject(project);
  return project;
};

// ---- Comments and files -------------------------------------------------------

exports.addComment = async (projectId, taskId, text, user) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  const task = findTaskOrThrow(project, taskId);
  task.comments.push({ text, byUserId: idOf(user) });
  await saveProject(project);
  await notifyUsers(projectParticipants(project), {
    actor: idOf(user), type: 'system', title: 'New project comment',
    body: `${user.firstName} commented on ${task.title}.`, link: `/projects/${project._id}`,
  });
  return project;
};

exports.addAttachment = async (projectId, taskId, attachment, user) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  const task = findTaskOrThrow(project, taskId);
  task.attachments.push(attachment);
  await saveProject(project);
  return project;
};

exports.addProjectFile = async (projectId, attachment, user) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  project.files.push(attachment);
  await saveProject(project);
  return project.files[project.files.length - 1];
};

exports.deleteProjectFile = async (projectId, fileId, user) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  const file = project.files.id(fileId);
  if (!file) throw ApiError.notFound('Project file not found');
  if (file.publicId) await cloudinary.deleteAsset(file.publicId, file.resourceType || 'raw');
  file.deleteOne();
  await saveProject(project);
  return project;
};

// ---- Evaluation ---------------------------------------------------------------

exports.evaluateProject = async (projectId, user, payload) => {
  const project = await loadProject(projectId);
  requireManager(project, user);
  if (project.status !== 'review') {
    throw ApiError.conflict('A project must be in review before it can be evaluated');
  }
  project.evaluation = {
    ...payload,
    evaluatedBy: idOf(user),
    evaluatedAt: new Date(),
  };
  project.statusHistory.push({ from: project.status, to: 'completed', changedBy: idOf(user), note: 'Project evaluated' });
  project.status = 'completed';
  await saveProject(project);
  await notifyUsers(project.teamMemberIds, {
    actor: idOf(user), type: 'system', title: 'Project evaluation is ready',
    body: `${project.title} has been evaluated.`, link: `/projects/${project._id}`,
  });
  await auditLogger.logAction({
    actor: idOf(user), action: 'project_evaluated', targetType: 'Project', targetId: project._id,
    metadata: { score: payload.score },
  });
  return project;
};

exports.getGithubSummary = async (projectId, user) => {
  const project = await loadProject(projectId);
  requireWorkspaceAccess(project, user);
  const repoUrl = project.githubRepoUrl || project.repoUrl;
  if (!project.githubOwner || !project.githubRepo) {
    if (!repoUrl) throw ApiError.badRequest('This project has no linked GitHub repository');
    const match = repoUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/#?]+)\/?$/i);
    if (!match) throw ApiError.badRequest('The linked repository URL is not a valid GitHub repository URL');
    project.githubOwner = match[1];
    project.githubRepo = match[2].replace(/\.git$/i, '');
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
    recentCommits: commits.map((commit) => ({
      sha: commit.sha.slice(0, 7),
      message: commit.commit.message,
      author: commit.commit.author.name,
      date: commit.commit.author.date,
    })),
    contributors: contributors.map((contributor) => ({
      username: contributor.login,
      avatarUrl: contributor.avatar_url,
      commits: contributor.contributions,
    })),
  };
};
