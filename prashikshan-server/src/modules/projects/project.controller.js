const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const crypto = require('crypto');
const projectService = require('./project.service');
const cloudinary = require('../../utils/cloudinary');

exports.createProject = catchAsync(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Project created', data: project });
});

exports.listProjects = catchAsync(async (req, res) => {
  const { items, meta } = await projectService.listProjects(req.query, req.user);
  sendSuccess(res, { message: 'Projects list', data: items, meta });
});

exports.getProject = catchAsync(async (req, res) => {
  const project = await projectService.getProjectById(req.params.projectId, req.user);
  sendSuccess(res, { message: 'Project details', data: project });
});

exports.updateProject = catchAsync(async (req, res) => {
  const project = await projectService.updateProject(req.params.projectId, req.user, req.body);
  sendSuccess(res, { message: 'Project updated', data: project });
});

exports.deleteProject = catchAsync(async (req, res) => {
  await projectService.deleteProject(req.params.projectId, req.user);
  sendSuccess(res, { message: 'Project deleted' });
});

exports.applyToProject = catchAsync(async (req, res) => {
  const application = await projectService.applyToProject(req.params.projectId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Application submitted', data: application });
});

exports.listApplications = catchAsync(async (req, res) => {
  const applications = await projectService.listApplications(req.params.projectId, req.user);
  sendSuccess(res, { message: 'Project applications', data: applications });
});

exports.reviewApplication = catchAsync(async (req, res) => {
  const application = await projectService.reviewApplication(
    req.params.projectId,
    req.params.applicationId,
    req.user,
    req.body.status
  );
  sendSuccess(res, { message: 'Application reviewed', data: application });
});

exports.getMyApplication = catchAsync(async (req, res) => {
  const application = await projectService.getMyApplication(req.params.projectId, req.user);
  sendSuccess(res, { message: 'Your project application', data: application });
});

exports.withdrawApplication = catchAsync(async (req, res) => {
  const application = await projectService.withdrawApplication(req.params.projectId, req.user);
  sendSuccess(res, { message: 'Application withdrawn', data: application });
});

exports.addTeamMember = catchAsync(async (req, res) => {
  const project = await projectService.addTeamMember(req.params.projectId, req.user, req.body.studentId);
  sendSuccess(res, { message: 'Team member added', data: project });
});

exports.removeTeamMember = catchAsync(async (req, res) => {
  const project = await projectService.removeTeamMember(req.params.projectId, req.user, req.params.studentId);
  sendSuccess(res, { message: 'Team member removed', data: project });
});

exports.addMilestone = catchAsync(async (req, res) => {
  const project = await projectService.addMilestone(req.params.projectId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Milestone added', data: project });
});

exports.updateMilestone = catchAsync(async (req, res) => {
  const project = await projectService.updateMilestone(
    req.params.projectId,
    req.params.milestoneId,
    req.user,
    req.body
  );
  sendSuccess(res, { message: 'Milestone updated', data: project });
});

exports.deleteMilestone = catchAsync(async (req, res) => {
  const project = await projectService.deleteMilestone(req.params.projectId, req.params.milestoneId, req.user);
  sendSuccess(res, { message: 'Milestone deleted', data: project });
});

exports.createTask = catchAsync(async (req, res) => {
  const project = await projectService.createTask(req.params.projectId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Task created', data: project });
});

exports.updateTask = catchAsync(async (req, res) => {
  const project = await projectService.updateTask(req.params.projectId, req.params.taskId, req.user, req.body);
  sendSuccess(res, { message: 'Task updated', data: project });
});

exports.moveTask = catchAsync(async (req, res) => {
  const project = await projectService.moveTask(req.params.projectId, req.params.taskId, req.user, req.body);
  sendSuccess(res, { message: 'Task moved', data: project });
});

exports.deleteTask = catchAsync(async (req, res) => {
  const project = await projectService.deleteTask(req.params.projectId, req.params.taskId, req.user);
  sendSuccess(res, { message: 'Task deleted', data: project });
});

exports.addComment = catchAsync(async (req, res) => {
  const project = await projectService.addComment(req.params.projectId, req.params.taskId, req.body.text, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Comment added', data: project });
});

async function uploadToCloudinary(file) {
  const publicId = `${crypto.randomUUID()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const resourceType = file.mimetype.startsWith('image/') ? 'image' : 'raw';
  return cloudinary.uploadBuffer(file.buffer, {
    folder: 'prashikshan/project-workspace',
    public_id: publicId,
    resource_type: resourceType,
    type: 'authenticated',
  });
}

function attachmentMetadata(file, result, userId) {
  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    filename: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    uploadedBy: userId,
  };
}

exports.uploadAttachment = catchAsync(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  await projectService.assertWorkspaceAccess(req.params.projectId, req.user);
  const uploaded = await uploadToCloudinary(req.file);
  const project = await projectService.addAttachment(
    req.params.projectId,
    req.params.taskId,
    attachmentMetadata(req.file, uploaded, req.user.id),
    req.user
  );
  sendSuccess(res, { statusCode: 201, message: 'File uploaded', data: project });
});

exports.uploadProjectFile = catchAsync(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  await projectService.assertWorkspaceAccess(req.params.projectId, req.user);
  const uploaded = await uploadToCloudinary(req.file);
  const file = await projectService.addProjectFile(
    req.params.projectId,
    attachmentMetadata(req.file, uploaded, req.user.id),
    req.user
  );
  sendSuccess(res, { statusCode: 201, message: 'Project file uploaded', data: file });
});

exports.deleteProjectFile = catchAsync(async (req, res) => {
  const project = await projectService.deleteProjectFile(req.params.projectId, req.params.fileId, req.user);
  sendSuccess(res, { message: 'Project file removed', data: project });
});

exports.evaluateProject = catchAsync(async (req, res) => {
  const project = await projectService.evaluateProject(req.params.projectId, req.user, req.body);
  sendSuccess(res, { message: 'Project evaluated', data: project });
});

exports.getGithubSummary = catchAsync(async (req, res) => {
  const summary = await projectService.getGithubSummary(req.params.projectId, req.user);
  sendSuccess(res, { message: 'GitHub summary', data: summary });
});
