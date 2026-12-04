const path = require('path');
const fs = require('fs');
const ProjectTeam = require('../../models/ProjectTeam');
const Task = require('../../models/Task');
const TeamMessage = require('../../models/TeamMessage');
const TeamFile = require('../../models/TeamFile');
const User = require('../../models/User');
const Project = require('../../models/Project');
const ApiError = require('../../shared/ApiError');
const logger = require('../../config/logger');
const notificationService = require('../notifications/notification.service');
const { emitToTeam, emitToUser } = require('../../utils/socketEmitter');
const cloudinary = require('../../utils/cloudinary');

/**
 * Helper: ensure local uploads directory exists
 */
function ensureLocalUploadsDir() {
  const dir = path.join(__dirname, '../../../public/uploads/teams');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

/**
 * Authorization helper: Asserts that user has access to team.
 * If user is super_admin, leader, or in members, access is granted.
 * Otherwise throws 403 Forbidden.
 */
async function assertTeamAccess(teamId, user) {
  const team = await ProjectTeam.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }

  const userId = user._id.toString();
  const isSuperAdmin = user.role === 'super_admin';
  const isLeader = team.leader?.toString() === userId;
  const memberObj = team.members.find((m) => m.user?.toString() === userId);
  const isMember = Boolean(memberObj);

  if (!isSuperAdmin && !isLeader && !isMember) {
    throw ApiError.forbidden('Non-members cannot access team resources.');
  }

  const role = isLeader ? 'leader' : memberObj ? memberObj.role : isSuperAdmin ? 'leader' : 'viewer';
  return { team, role };
}

/**
 * Asserts that user is the team leader or super_admin
 */
async function assertTeamLeader(teamId, user) {
  const { team, role } = await assertTeamAccess(teamId, user);
  if (role !== 'leader' && user.role !== 'super_admin') {
    throw ApiError.forbidden('Only team leaders can perform this action.');
  }
  return team;
}

/**
 * Team Creation
 */
async function createTeam(user, data) {
  const { name, description, project, tags, members: initialMembers } = data;

  const teamData = {
    name,
    description: description || '',
    project: project || null,
    createdBy: user._id,
    leader: user._id,
    members: [{ user: user._id, role: 'leader', joinedAt: new Date() }],
    tags: Array.isArray(tags) ? tags : [],
    status: 'active',
  };

  if (project) {
    const proj = await Project.findById(project);
    if (proj) {
      if (proj.collegeId) teamData.college = proj.collegeId;
      if (proj.companyId) teamData.company = proj.companyId;
    }
  }

  const team = await ProjectTeam.create(teamData);

  // If initial members were passed (e.g. emails or userIds)
  if (Array.isArray(initialMembers) && initialMembers.length > 0) {
    for (const item of initialMembers) {
      const targetUserId = item.userId || item;
      if (targetUserId && targetUserId.toString() !== user._id.toString()) {
        try {
          await addMember(team._id, user, { userId: targetUserId, role: item.role || 'member' });
        } catch (e) {
          logger.warn(`Could not add initial member ${targetUserId}: ${e.message}`);
        }
      }
    }
  }

  // Populate leader and members
  await team.populate([
    { path: 'leader', select: 'firstName lastName email avatar role' },
    { path: 'members.user', select: 'firstName lastName email avatar role' },
    { path: 'project', select: 'title description status' },
  ]);

  return team;
}

/**
 * List teams for user
 */
async function getTeamsForUser(user, query = {}) {
  const userId = user._id;
  const isSuperAdmin = user.role === 'super_admin';

  let filter = {};
  if (!isSuperAdmin) {
    filter = {
      $or: [{ leader: userId }, { 'members.user': userId }],
    };
  }

  if (query.search) {
    filter.name = { $regex: query.search.trim(), $options: 'i' };
  }
  if (query.status) {
    filter.status = query.status;
  }
  if (query.project) {
    filter.project = query.project;
  }

  const teams = await ProjectTeam.find(filter)
    .populate('leader', 'firstName lastName email avatar role')
    .populate('members.user', 'firstName lastName email avatar role')
    .populate('project', 'title status')
    .sort({ updatedAt: -1 });

  // Enrich with quick task summary
  const teamIds = teams.map((t) => t._id);
  const taskCounts = await Task.aggregate([
    { $match: { team: { $in: teamIds } } },
    {
      $group: {
        _id: { team: '$team', status: '$status' },
        count: { $sum: 1 },
      },
    },
  ]);

  const taskMap = {};
  for (const item of taskCounts) {
    const tId = item._id.team.toString();
    if (!taskMap[tId]) taskMap[tId] = { total: 0, done: 0, in_progress: 0, todo: 0, review: 0 };
    taskMap[tId][item._id.status] = item.count;
    taskMap[tId].total += item.count;
  }

  return teams.map((team) => {
    const tJson = team.toObject();
    tJson.taskStats = taskMap[team._id.toString()] || { total: 0, done: 0, in_progress: 0, todo: 0, review: 0 };
    return tJson;
  });
}

/**
 * Get Team by ID
 */
async function getTeamById(teamId, user) {
  const { team, role } = await assertTeamAccess(teamId, user);

  await team.populate([
    { path: 'leader', select: 'firstName lastName email avatar role' },
    { path: 'members.user', select: 'firstName lastName email avatar role' },
    { path: 'project', select: 'title description status skills durationWeeks' },
  ]);

  // Aggregate stats
  const [taskStats, fileCount, messageCount] = await Promise.all([
    Task.aggregate([
      { $match: { team: team._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    TeamFile.countDocuments({ team: team._id }),
    TeamMessage.countDocuments({ team: team._id, isDeleted: false }),
  ]);

  const stats = { totalTasks: 0, todo: 0, in_progress: 0, review: 0, done: 0, totalFiles: fileCount, totalMessages: messageCount };
  for (const item of taskStats) {
    stats[item._id] = item.count;
    stats.totalTasks += item.count;
  }

  const result = team.toObject();
  result.userRole = role;
  result.stats = stats;
  return result;
}

/**
 * Update Team
 */
async function updateTeam(teamId, user, updates) {
  await assertTeamLeader(teamId, user);

  const allowedUpdates = ['name', 'description', 'status', 'tags', 'avatar'];
  const updateData = {};
  for (const key of allowedUpdates) {
    if (updates[key] !== undefined) {
      updateData[key] = updates[key];
    }
  }

  const updatedTeam = await ProjectTeam.findByIdAndUpdate(teamId, { $set: updateData }, { new: true })
    .populate('leader', 'firstName lastName email avatar role')
    .populate('members.user', 'firstName lastName email avatar role');

  emitToTeam(teamId, 'team:updated', updatedTeam);
  return updatedTeam;
}

/**
 * Delete Team
 */
async function deleteTeam(teamId, user) {
  await assertTeamLeader(teamId, user);

  await Promise.all([
    ProjectTeam.findByIdAndDelete(teamId),
    Task.deleteMany({ team: teamId }),
    TeamMessage.deleteMany({ team: teamId }),
    TeamFile.deleteMany({ team: teamId }),
  ]);

  emitToTeam(teamId, 'team:deleted', { teamId });
  return { message: 'Team and related collaboration items deleted successfully' };
}

/**
 * Member Management: Add Member
 */
async function addMember(teamId, currentUser, { email, userId, role = 'member' }) {
  const { team, role: userRole } = await assertTeamAccess(teamId, currentUser);
  if (userRole !== 'leader' && userRole !== 'mentor' && currentUser.role !== 'super_admin') {
    throw ApiError.forbidden('Only team leaders or mentors can invite new members.');
  }

  let targetUser = null;
  if (userId) {
    targetUser = await User.findById(userId);
  } else if (email) {
    targetUser = await User.findOne({ email: email.toLowerCase().trim() });
  }

  if (!targetUser) {
    throw ApiError.notFound('User to invite not found. Ensure email address is registered.');
  }

  const targetIdStr = targetUser._id.toString();

  // Validate membership uniqueness
  const isAlreadyMember = team.isMember(targetIdStr);
  if (isAlreadyMember) {
    throw ApiError.conflict(`User (${targetUser.email}) is already a member of this team.`);
  }

  // Add to team
  team.members.push({
    user: targetUser._id,
    role: role || 'member',
    joinedAt: new Date(),
  });

  await team.save();

  await team.populate([
    { path: 'members.user', select: 'firstName lastName email avatar role' },
    { path: 'leader', select: 'firstName lastName email avatar role' },
  ]);

  // Create notification for target user
  try {
    await notificationService.create({
      recipient: targetUser._id,
      type: 'team_invite',
      title: 'Joined Team',
      body: `You have been added to team "${team.name}" as ${role}.`,
      link: `/teams/${team._id}`,
    });
  } catch (err) {
    logger.warn(`Failed to create notification: ${err.message}`);
  }

  // Real-time broadcast
  const memberData = team.members.find((m) => m.user?._id?.toString() === targetIdStr);
  emitToTeam(teamId, 'team:member:added', { teamId, member: memberData });
  emitToUser(targetIdStr, 'team:joined', { teamId, teamName: team.name });

  return team;
}

/**
 * Member Management: Update Role
 */
async function updateMemberRole(teamId, currentUser, targetUserId, newRole) {
  await assertTeamLeader(teamId, currentUser);

  const team = await ProjectTeam.findById(teamId);
  const targetIdStr = targetUserId.toString();

  const member = team.members.find((m) => m.user?.toString() === targetIdStr);
  if (!member) {
    throw ApiError.notFound('Member not found in this team.');
  }

  // If promoting to leader
  if (newRole === 'leader') {
    // Current leader becomes member
    const currentLeaderId = team.leader.toString();
    const leaderMember = team.members.find((m) => m.user?.toString() === currentLeaderId);
    if (leaderMember) leaderMember.role = 'member';
    team.leader = targetUserId;
  }

  member.role = newRole;
  await team.save();

  await team.populate('members.user', 'firstName lastName email avatar role');
  emitToTeam(teamId, 'team:member:role_updated', { teamId, userId: targetUserId, role: newRole });

  return team;
}

/**
 * Member Management: Remove Member or Leave Team
 */
async function removeMember(teamId, currentUser, targetUserId) {
  const { team, role: userRole } = await assertTeamAccess(teamId, currentUser);
  const targetIdStr = targetUserId.toString();
  const currentIdStr = currentUser._id.toString();

  const isSelf = currentIdStr === targetIdStr;
  const isLeader = userRole === 'leader' || currentUser.role === 'super_admin';

  if (!isSelf && !isLeader) {
    throw ApiError.forbidden('Only leaders can remove members, or members can leave on their own.');
  }

  if (team.leader?.toString() === targetIdStr) {
    if (team.members.length > 1) {
      throw ApiError.badRequest('Please transfer leadership to another member before leaving.');
    }
  }

  team.members = team.members.filter((m) => m.user?.toString() !== targetIdStr);
  await team.save();

  emitToTeam(teamId, 'team:member:removed', { teamId, userId: targetUserId });
  emitToUser(targetIdStr, 'team:removed', { teamId });

  return { message: 'Member removed successfully' };
}

/**
 * Task Management: List Tasks
 */
async function listTasks(teamId, user, filters = {}) {
  await assertTeamAccess(teamId, user);

  const query = { team: teamId };
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.assignee) query.assignee = filters.assignee;
  if (filters.search) {
    query.title = { $regex: filters.search.trim(), $options: 'i' };
  }

  const tasks = await Task.find(query)
    .populate('assignee', 'firstName lastName email avatar')
    .populate('createdBy', 'firstName lastName email avatar')
    .populate('comments.byUser', 'firstName lastName email avatar')
    .sort({ order: 1, createdAt: -1 });

  return tasks;
}

/**
 * Task Management: Create Task
 */
async function createTask(teamId, user, taskData) {
  const { team, role } = await assertTeamAccess(teamId, user);
  if (role === 'viewer') {
    throw ApiError.forbidden('Viewers cannot create tasks.');
  }

  const { title, description, priority, status, assignee, dueDate, tags } = taskData;

  // Validate assignee is a team member if specified
  if (assignee) {
    const isAssigneeMember = team.isMember(assignee);
    if (!isAssigneeMember) {
      throw ApiError.badRequest('Assignee must be an active member of this team.');
    }
  }

  // Get max order in this status
  const lastTask = await Task.findOne({ team: teamId, status: status || 'todo' }).sort({ order: -1 });
  const nextOrder = lastTask ? (lastTask.order || 0) + 1 : 0;

  const task = await Task.create({
    team: teamId,
    title,
    description: description || '',
    priority: priority || 'medium',
    status: status || 'todo',
    assignee: assignee || null,
    createdBy: user._id,
    dueDate: dueDate || null,
    order: nextOrder,
    tags: Array.isArray(tags) ? tags : [],
  });

  await task.populate([
    { path: 'assignee', select: 'firstName lastName email avatar' },
    { path: 'createdBy', select: 'firstName lastName email avatar' },
  ]);

  // Send assignment notification
  if (assignee && assignee.toString() !== user._id.toString()) {
    try {
      await notificationService.create({
        recipient: assignee,
        type: 'task_assigned',
        title: 'Task Assigned',
        body: `You were assigned task "${task.title}" in team "${team.name}".`,
        link: `/teams/${teamId}?tab=tasks`,
      });
    } catch (err) {
      logger.warn(`Failed to send assignment notification: ${err.message}`);
    }
  }

  emitToTeam(teamId, 'team:task:created', task);
  return task;
}

/**
 * Task Management: Update Task (with optimistic locking / concurrent edit guard)
 */
async function updateTask(teamId, taskId, user, updates) {
  const { team, role } = await assertTeamAccess(teamId, user);
  if (role === 'viewer') {
    throw ApiError.forbidden('Viewers cannot edit tasks.');
  }

  const task = await Task.findOne({ _id: taskId, team: teamId });
  if (!task) {
    throw ApiError.notFound('Task not found in this team.');
  }

  // Check version for concurrent edit handling if provided
  if (updates.__v !== undefined && task.__v !== updates.__v) {
    throw ApiError.conflict('This task was modified by another collaborator. Please refresh and try again.');
  }

  const previousAssignee = task.assignee?.toString();
  const previousStatus = task.status;

  const allowed = ['title', 'description', 'status', 'priority', 'assignee', 'dueDate', 'tags', 'order'];
  for (const field of allowed) {
    if (updates[field] !== undefined) {
      task[field] = updates[field];
    }
  }

  if (updates.assignee && updates.assignee !== previousAssignee) {
    const isMember = team.isMember(updates.assignee);
    if (!isMember) {
      throw ApiError.badRequest('Assignee must be a member of this team.');
    }
  }

  await task.save();

  await task.populate([
    { path: 'assignee', select: 'firstName lastName email avatar' },
    { path: 'createdBy', select: 'firstName lastName email avatar' },
    { path: 'comments.byUser', select: 'firstName lastName email avatar' },
  ]);

  // Notify new assignee if changed
  if (task.assignee && task.assignee._id.toString() !== previousAssignee && task.assignee._id.toString() !== user._id.toString()) {
    try {
      await notificationService.create({
        recipient: task.assignee._id,
        type: 'task_assigned',
        title: 'Task Assigned',
        body: `You were assigned task "${task.title}" in team "${team.name}".`,
        link: `/teams/${teamId}?tab=tasks`,
      });
    } catch (err) {
      logger.warn(`Failed to send assignment notification: ${err.message}`);
    }
  }

  // Notify if status completed
  if (task.status === 'done' && previousStatus !== 'done' && task.createdBy.toString() !== user._id.toString()) {
    try {
      await notificationService.create({
        recipient: task.createdBy,
        type: 'task_completed',
        title: 'Task Completed',
        body: `Task "${task.title}" was marked as done by ${user.firstName || 'a member'}.`,
        link: `/teams/${teamId}?tab=tasks`,
      });
    } catch (err) {
      logger.warn(`Failed to send completion notification: ${err.message}`);
    }
  }

  emitToTeam(teamId, 'team:task:updated', task);
  return task;
}

/**
 * Task Management: Move Task status / order (Kanban action)
 */
async function moveTask(teamId, taskId, user, { status, targetOrder }) {
  await assertTeamAccess(teamId, user);

  const task = await Task.findOne({ _id: taskId, team: teamId });
  if (!task) {
    throw ApiError.notFound('Task not found.');
  }

  task.status = status;
  if (typeof targetOrder === 'number') {
    task.order = targetOrder;
  }

  await task.save();

  await task.populate([
    { path: 'assignee', select: 'firstName lastName email avatar' },
    { path: 'createdBy', select: 'firstName lastName email avatar' },
    { path: 'comments.byUser', select: 'firstName lastName email avatar' },
  ]);

  emitToTeam(teamId, 'team:task:moved', { taskId, status, order: task.order, task });
  return task;
}

/**
 * Task Management: Delete Task
 */
async function deleteTask(teamId, taskId, user) {
  const { team, role } = await assertTeamAccess(teamId, user);

  const task = await Task.findOne({ _id: taskId, team: teamId });
  if (!task) {
    throw ApiError.notFound('Task not found.');
  }

  const isCreator = task.createdBy?.toString() === user._id.toString();
  const isLeader = role === 'leader' || user.role === 'super_admin';

  if (!isCreator && !isLeader) {
    throw ApiError.forbidden('Only task creators or team leaders can delete tasks.');
  }

  await Task.findByIdAndDelete(taskId);
  emitToTeam(teamId, 'team:task:deleted', { taskId });
  return { message: 'Task deleted successfully' };
}

/**
 * Task Management: Add Comment
 */
async function addComment(teamId, taskId, user, text) {
  const { team } = await assertTeamAccess(teamId, user);

  const task = await Task.findOne({ _id: taskId, team: teamId });
  if (!task) {
    throw ApiError.notFound('Task not found.');
  }

  task.comments.push({
    text: text.trim(),
    byUser: user._id,
    createdAt: new Date(),
  });

  await task.save();

  await task.populate([
    { path: 'assignee', select: 'firstName lastName email avatar' },
    { path: 'createdBy', select: 'firstName lastName email avatar' },
    { path: 'comments.byUser', select: 'firstName lastName email avatar' },
  ]);

  const newComment = task.comments[task.comments.length - 1];

  // Notify assignee or creator if not the commenter
  const recipients = new Set();
  if (task.assignee && task.assignee._id.toString() !== user._id.toString()) {
    recipients.add(task.assignee._id.toString());
  }
  if (task.createdBy && task.createdBy._id.toString() !== user._id.toString()) {
    recipients.add(task.createdBy._id.toString());
  }

  for (const rId of recipients) {
    try {
      await notificationService.create({
        recipient: rId,
        type: 'task_comment',
        title: 'New Task Comment',
        body: `${user.firstName || 'A teammate'} commented on "${task.title}": "${text.substring(0, 80)}"`,
        link: `/teams/${teamId}?tab=tasks`,
      });
    } catch (e) {
      logger.warn(`Failed to notify task comment: ${e.message}`);
    }
  }

  emitToTeam(teamId, 'team:task:commented', { taskId, comment: newComment, task });
  return task;
}

/**
 * Group Chat: List Messages
 */
async function listMessages(teamId, user, query = {}) {
  await assertTeamAccess(teamId, user);

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 50));

  const messages = await TeamMessage.find({ team: teamId, isDeleted: false })
    .populate('sender', 'firstName lastName email avatar role')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return messages.reverse();
}

/**
 * Group Chat: Send Message
 */
async function sendMessage(teamId, user, { content, type = 'text', attachment = null }) {
  await assertTeamAccess(teamId, user);

  if (!content?.trim() && !attachment) {
    throw ApiError.badRequest('Message content or attachment is required.');
  }

  const message = await TeamMessage.create({
    team: teamId,
    sender: user._id,
    content: content ? content.trim() : '',
    type: type || (attachment ? 'file' : 'text'),
    attachment: attachment || null,
  });

  await message.populate('sender', 'firstName lastName email avatar role');

  emitToTeam(teamId, 'team:message:new', message);
  return message;
}

/**
 * File Sharing: List Files
 */
async function listFiles(teamId, user, query = {}) {
  await assertTeamAccess(teamId, user);

  const filter = { team: teamId };
  if (query.category) filter.category = query.category;

  const files = await TeamFile.find(filter)
    .populate('uploadedBy', 'firstName lastName email avatar')
    .sort({ createdAt: -1 });

  return files;
}

/**
 * File Sharing: Upload File with Cloudinary and Local Fallback
 */
async function uploadFile(teamId, user, file, category = 'general') {
  const { team } = await assertTeamAccess(teamId, user);

  if (!file) {
    throw ApiError.badRequest('No file provided.');
  }

  // Max 15MB file size limit
  const MAX_SIZE = 15 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    throw ApiError.badRequest('File size exceeds the 15MB limit.');
  }

  let fileUrl = '';

  // Try Cloudinary if configured
  try {
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
      const resourceType = file.mimetype.startsWith('image/') ? 'image' : 'raw';
      const uploaded = await cloudinary.uploadBuffer(file.buffer, {
        folder: `prashikshan/teams/${teamId}`,
        resource_type: resourceType,
      });
      fileUrl = uploaded.secure_url || uploaded.url;
    }
  } catch (err) {
    logger.warn(`Cloudinary upload skipped or failed: ${err.message}. Using local disk storage.`);
  }

  // Fallback to local uploads directory or base64 data URI
  if (!fileUrl) {
    try {
      const uploadDir = ensureLocalUploadsDir();
      const uniqueName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const filePath = path.join(uploadDir, uniqueName);
      fs.writeFileSync(filePath, file.buffer);
      fileUrl = `/uploads/teams/${uniqueName}`;
    } catch (diskErr) {
      // In-memory data URI fallback if filesystem is read-only
      fileUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    }
  }

  // Determine category from mime type if not explicitly passed
  let detectedCategory = category || 'general';
  if (file.mimetype.startsWith('image/')) detectedCategory = 'image';
  else if (file.mimetype.includes('pdf') || file.mimetype.includes('word') || file.mimetype.includes('text/plain')) detectedCategory = 'document';
  else if (file.mimetype.includes('zip') || file.mimetype.includes('tar') || file.mimetype.includes('compressed')) detectedCategory = 'archive';
  else if (file.mimetype.includes('json') || file.mimetype.includes('javascript') || file.mimetype.includes('html')) detectedCategory = 'code';

  const teamFile = await TeamFile.create({
    team: teamId,
    name: file.originalname,
    url: fileUrl,
    size: file.size,
    mimeType: file.mimetype,
    uploadedBy: user._id,
    category: detectedCategory,
  });

  await teamFile.populate('uploadedBy', 'firstName lastName email avatar');

  // Broadcast to team
  emitToTeam(teamId, 'team:file:added', teamFile);

  // Post system message to team chat
  await sendMessage(teamId, user, {
    content: `Shared file "${file.originalname}"`,
    type: 'file',
    attachment: {
      name: file.originalname,
      url: fileUrl,
      size: file.size,
      mimeType: file.mimetype,
    },
  });

  return teamFile;
}

/**
 * File Sharing: Delete File
 */
async function deleteFile(teamId, fileId, user) {
  const { role } = await assertTeamAccess(teamId, user);

  const file = await TeamFile.findOne({ _id: fileId, team: teamId });
  if (!file) {
    throw ApiError.notFound('File not found.');
  }

  const isUploader = file.uploadedBy?.toString() === user._id.toString();
  const isLeader = role === 'leader' || user.role === 'super_admin';

  if (!isUploader && !isLeader) {
    throw ApiError.forbidden('Only the uploader or team leader can delete this file.');
  }

  await TeamFile.findByIdAndDelete(fileId);
  emitToTeam(teamId, 'team:file:deleted', { fileId });

  return { message: 'File deleted successfully' };
}

module.exports = {
  assertTeamAccess,
  assertTeamLeader,
  createTeam,
  getTeamsForUser,
  getTeamById,
  updateTeam,
  deleteTeam,
  addMember,
  updateMemberRole,
  removeMember,
  listTasks,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  addComment,
  listMessages,
  sendMessage,
  listFiles,
  uploadFile,
  deleteFile,
};
