const express = require('express');
const projectController = require('./project.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const tenantScope = require('../../middlewares/tenantScope');
const upload = require('../../middlewares/upload');
const { singleDocumentUpload } = require('../../middlewares/upload');
const {
  createProjectRules,
  updateProjectRules,
  addTeamMemberRules,
  createMilestoneRules,
  createTaskRules,
  moveTaskRules,
  addCommentRules,
} = require('./project.validation');

const router = express.Router();

router.use(authenticate, tenantScope);

const canManage = authorize('mentor', 'company_hr', 'college_admin', 'placement_officer', 'super_admin');

// --- Projects ---
router.post('/', canManage, createProjectRules, validate, projectController.createProject);
router.get('/', projectController.listProjects);
router.get('/:projectId', projectController.getProject);
router.patch('/:projectId', canManage, updateProjectRules, validate, projectController.updateProject);
router.delete('/:projectId', canManage, projectController.deleteProject);

// --- Team ---
router.post('/:projectId/team', canManage, addTeamMemberRules, validate, projectController.addTeamMember);
router.delete('/:projectId/team/:studentId', canManage, projectController.removeTeamMember);

// --- Milestones ---
router.post('/:projectId/milestones', canManage, createMilestoneRules, validate, projectController.addMilestone);
router.patch('/:projectId/milestones/:milestoneId', canManage, projectController.updateMilestone);
router.delete('/:projectId/milestones/:milestoneId', canManage, projectController.deleteMilestone);

// --- Kanban tasks (team members + mentor/HR can manage) ---
router.post('/:projectId/tasks', createTaskRules, validate, projectController.createTask);
router.patch('/:projectId/tasks/:taskId', projectController.updateTask);
router.patch('/:projectId/tasks/:taskId/move', moveTaskRules, validate, projectController.moveTask);
router.delete('/:projectId/tasks/:taskId', canManage, projectController.deleteTask);

// --- Comments & attachments ---
router.post('/:projectId/tasks/:taskId/comments', addCommentRules, validate, projectController.addComment);
router.post(
  '/:projectId/tasks/:taskId/attachments',
  singleDocumentUpload('file'),
  projectController.uploadAttachment
);

// --- GitHub ---
router.get('/:projectId/github', projectController.getGithubSummary);

module.exports = router;