const express = require('express');
const authenticate = require('../../middlewares/auth');
const tenantScope = require('../../middlewares/tenantScope');
const validate = require('../../validate');
const { singleAttachmentUpload } = require('../../middlewares/upload');
const teamController = require('./team.controller');
const {
  createTeamRules,
  updateTeamRules,
  addMemberRules,
  updateMemberRoleRules,
  createTaskRules,
  updateTaskRules,
  moveTaskRules,
  addCommentRules,
  sendMessageRules,
} = require('./team.validation');

const router = express.Router();

// Require auth and tenant scoping for all team routes
router.use(authenticate, tenantScope);

// Teams
router.post('/', createTeamRules, validate, teamController.createTeam);
router.get('/', teamController.listTeams);
router.get('/:teamId', teamController.getTeam);
router.patch('/:teamId', updateTeamRules, validate, teamController.updateTeam);
router.delete('/:teamId', teamController.deleteTeam);

// Members
router.post('/:teamId/members', addMemberRules, validate, teamController.addMember);
router.patch('/:teamId/members/:memberId', updateMemberRoleRules, validate, teamController.updateMemberRole);
router.delete('/:teamId/members/:memberId', teamController.removeMember);

// Tasks
router.get('/:teamId/tasks', teamController.listTasks);
router.post('/:teamId/tasks', createTaskRules, validate, teamController.createTask);
router.patch('/:teamId/tasks/:taskId', updateTaskRules, validate, teamController.updateTask);
router.patch('/:teamId/tasks/:taskId/move', moveTaskRules, validate, teamController.moveTask);
router.delete('/:teamId/tasks/:taskId', teamController.deleteTask);
router.post('/:teamId/tasks/:taskId/comments', addCommentRules, validate, teamController.addComment);

// Group Chat
router.get('/:teamId/messages', teamController.listMessages);
router.post('/:teamId/messages', sendMessageRules, validate, teamController.sendMessage);

// Files
router.get('/:teamId/files', teamController.listFiles);
router.post('/:teamId/files', singleAttachmentUpload('file'), teamController.uploadFile);
router.delete('/:teamId/files/:fileId', teamController.deleteFile);

module.exports = router;
