const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const projectService = require('./project.service');
const cloudinary = require('../../utils/cloudinary');

exports.createProject = catchAsync(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user.id);
  sendSuccess(res, { statusCode: 201, message: 'Project created', data: project });
});

exports.listProjects = catchAsync(async (req, res) => {
  const { items, meta } = await projectService.listProjects(req.query, req.tenantFilter);
  sendSuccess(res, { message: 'Projects list', data: items, meta });
});

exports.getProject = catchAsync(async (req, res) => {
  const project = await projectService.getProjectById(req.params.projectId);
  sendSuccess(res, { message: 'Project details', data: project });
});

exports.updateProject = catchAsync(async (req, res) => {
  const project = await projectService.updateProject(req.params.projectId, req.tenantFilter, req.body);
  sendSuccess(res, { message: 'Project updated', data: project });
});

exports.deleteProject = catchAsync(async (req, res) => {
  await projectService.deleteProject(req.params.projectId, req.tenantFilter, req.user.id);
  sendSuccess(res, { message: 'Project deleted' });
});

// --- Team ---
exports.addTeamMember = catchAsync(async (req, res) => {
  const project = await projectService.addTeamMember(req.params.projectId, req.body.studentId);
  sendSuccess(res, { message: 'Team member added', data: project });
});

exports.removeTeamMember = catchAsync(async (req, res) => {
  const project = await projectService.removeTeamMember(req.params.projectId, req.params.studentId);
  sendSuccess(res, { message: 'Team member removed', data: project });
});

// --- Milestones ---
exports.addMilestone = catchAsync(async (req, res) => {
  const project = await projectService.addMilestone(req.params.projectId, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Milestone added', data: project });
});

exports.updateMilestone = catchAsync(async (req, res) => {
  const project = await projectService.updateMilestone(req.params.projectId, req.params.milestoneId, req.body);
  sendSuccess(res, { message: 'Milestone updated', data: project });
});

exports.deleteMilestone = catchAsync(async (req, res) => {
  const project = await projectService.deleteMilestone(req.params.projectId, req.params.milestoneId);
  sendSuccess(res, { message: 'Milestone deleted', data: project });
});

// --- Kanban tasks ---
exports.createTask = catchAsync(async (req, res) => {
  const project = await projectService.createTask(req.params.projectId, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Task created', data: project });
});

exports.updateTask = catchAsync(async (req, res) => {
  const project = await projectService.updateTask(req.params.projectId, req.params.taskId, req.body);
  sendSuccess(res, { message: 'Task updated', data: project });
});

exports.moveTask = catchAsync(async (req, res) => {
  const project = await projectService.moveTask(req.params.projectId, req.params.taskId, req.body);
  sendSuccess(res, { message: 'Task moved', data: project });
});

exports.deleteTask = catchAsync(async (req, res) => {
  const project = await projectService.deleteTask(req.params.projectId, req.params.taskId);
  sendSuccess(res, { message: 'Task deleted', data: project });
});

// --- Comments ---
exports.addComment = catchAsync(async (req, res) => {
  const project = await projectService.addComment(req.params.projectId, req.params.taskId, req.body.text, req.user.id);
  sendSuccess(res, { statusCode: 201, message: 'Comment added', data: project });
});

// --- File uploads (multer -> memory buffer -> Cloudinary) ---
exports.uploadAttachment = catchAsync(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'prashikshan/project-tasks', resource_type: 'auto' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(req.file.buffer);
  });

  const project = await projectService.addAttachment(req.params.projectId, req.params.taskId, {
    url: uploadResult.secure_url,
    filename: req.file.originalname,
    uploadedBy: req.user.id,
  });

  sendSuccess(res, { statusCode: 201, message: 'File uploaded', data: project });
});

// --- GitHub ---
exports.getGithubSummary = catchAsync(async (req, res) => {
  const summary = await projectService.getGithubSummary(req.params.projectId);
  sendSuccess(res, { message: 'GitHub summary', data: summary });
});