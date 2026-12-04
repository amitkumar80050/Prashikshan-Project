const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const teamService = require('./team.service');

// --- Team operations ---
exports.createTeam = catchAsync(async (req, res) => {
  const team = await teamService.createTeam(req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Team created successfully', data: team });
});

exports.listTeams = catchAsync(async (req, res) => {
  const teams = await teamService.getTeamsForUser(req.user, req.query);
  sendSuccess(res, { message: 'Teams fetched successfully', data: teams });
});

exports.getTeam = catchAsync(async (req, res) => {
  const team = await teamService.getTeamById(req.params.teamId, req.user);
  sendSuccess(res, { message: 'Team details fetched successfully', data: team });
});

exports.updateTeam = catchAsync(async (req, res) => {
  const team = await teamService.updateTeam(req.params.teamId, req.user, req.body);
  sendSuccess(res, { message: 'Team updated successfully', data: team });
});

exports.deleteTeam = catchAsync(async (req, res) => {
  const result = await teamService.deleteTeam(req.params.teamId, req.user);
  sendSuccess(res, { message: result.message });
});

// --- Members ---
exports.addMember = catchAsync(async (req, res) => {
  const team = await teamService.addMember(req.params.teamId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Member added to team successfully', data: team });
});

exports.updateMemberRole = catchAsync(async (req, res) => {
  const team = await teamService.updateMemberRole(req.params.teamId, req.user, req.params.memberId, req.body.role);
  sendSuccess(res, { message: 'Member role updated successfully', data: team });
});

exports.removeMember = catchAsync(async (req, res) => {
  const result = await teamService.removeMember(req.params.teamId, req.user, req.params.memberId);
  sendSuccess(res, { message: result.message });
});

// --- Tasks ---
exports.listTasks = catchAsync(async (req, res) => {
  const tasks = await teamService.listTasks(req.params.teamId, req.user, req.query);
  sendSuccess(res, { message: 'Tasks fetched successfully', data: tasks });
});

exports.createTask = catchAsync(async (req, res) => {
  const task = await teamService.createTask(req.params.teamId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Task created successfully', data: task });
});

exports.updateTask = catchAsync(async (req, res) => {
  const task = await teamService.updateTask(req.params.teamId, req.params.taskId, req.user, req.body);
  sendSuccess(res, { message: 'Task updated successfully', data: task });
});

exports.moveTask = catchAsync(async (req, res) => {
  const task = await teamService.moveTask(req.params.teamId, req.params.taskId, req.user, req.body);
  sendSuccess(res, { message: 'Task moved successfully', data: task });
});

exports.deleteTask = catchAsync(async (req, res) => {
  const result = await teamService.deleteTask(req.params.teamId, req.params.taskId, req.user);
  sendSuccess(res, { message: result.message });
});

exports.addComment = catchAsync(async (req, res) => {
  const task = await teamService.addComment(req.params.teamId, req.params.taskId, req.user, req.body.text);
  sendSuccess(res, { statusCode: 201, message: 'Comment added successfully', data: task });
});

// --- Chat Messages ---
exports.listMessages = catchAsync(async (req, res) => {
  const messages = await teamService.listMessages(req.params.teamId, req.user, req.query);
  sendSuccess(res, { message: 'Messages fetched successfully', data: messages });
});

exports.sendMessage = catchAsync(async (req, res) => {
  const message = await teamService.sendMessage(req.params.teamId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Message sent successfully', data: message });
});

// --- Files ---
exports.listFiles = catchAsync(async (req, res) => {
  const files = await teamService.listFiles(req.params.teamId, req.user, req.query);
  sendSuccess(res, { message: 'Files fetched successfully', data: files });
});

exports.uploadFile = catchAsync(async (req, res) => {
  const file = await teamService.uploadFile(req.params.teamId, req.user, req.file, req.body.category);
  sendSuccess(res, { statusCode: 201, message: 'File uploaded successfully', data: file });
});

exports.deleteFile = catchAsync(async (req, res) => {
  const result = await teamService.deleteFile(req.params.teamId, req.params.fileId, req.user);
  sendSuccess(res, { message: result.message });
});
