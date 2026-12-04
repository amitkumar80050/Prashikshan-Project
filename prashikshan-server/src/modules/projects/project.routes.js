const express = require('express');
const projectController = require('./project.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const tenantScope = require('../../middlewares/tenantScope');
const { singleAttachmentUpload } = require('../../middlewares/upload');
const {
  createProjectRules,
  updateProjectRules,
  addTeamMemberRules,
  createMilestoneRules,
  updateMilestoneRules,
  createTaskRules,
  updateTaskRules,
  moveTaskRules,
  addCommentRules,
  applyToProjectRules,
  reviewApplicationRules,
  evaluateProjectRules,
} = require('./project.validation');

const router = express.Router();

router.use(authenticate, tenantScope);

router.post('/', createProjectRules, validate, projectController.createProject);
router.get('/', projectController.listProjects);
router.get('/:projectId', projectController.getProject);
router.patch('/:projectId', updateProjectRules, validate, projectController.updateProject);
router.delete('/:projectId', projectController.deleteProject);

router.post('/:projectId/applications', applyToProjectRules, validate, projectController.applyToProject);
router.get('/:projectId/applications/mine', projectController.getMyApplication);
router.delete('/:projectId/applications/mine', projectController.withdrawApplication);
router.get('/:projectId/applications', projectController.listApplications);
router.patch(
  '/:projectId/applications/:applicationId',
  reviewApplicationRules,
  validate,
  projectController.reviewApplication
);

router.post('/:projectId/team', addTeamMemberRules, validate, projectController.addTeamMember);
router.delete('/:projectId/team/:studentId', projectController.removeTeamMember);

router.post('/:projectId/milestones', createMilestoneRules, validate, projectController.addMilestone);
router.patch('/:projectId/milestones/:milestoneId', updateMilestoneRules, validate, projectController.updateMilestone);
router.delete('/:projectId/milestones/:milestoneId', projectController.deleteMilestone);

router.post('/:projectId/tasks', createTaskRules, validate, projectController.createTask);
router.patch('/:projectId/tasks/:taskId', updateTaskRules, validate, projectController.updateTask);
router.patch('/:projectId/tasks/:taskId/move', moveTaskRules, validate, projectController.moveTask);
router.delete('/:projectId/tasks/:taskId', projectController.deleteTask);
router.post('/:projectId/tasks/:taskId/comments', addCommentRules, validate, projectController.addComment);
router.post(
  '/:projectId/tasks/:taskId/attachments',
  singleAttachmentUpload('file'),
  projectController.uploadAttachment
);

router.post('/:projectId/files', singleAttachmentUpload('file'), projectController.uploadProjectFile);
router.delete('/:projectId/files/:fileId', projectController.deleteProjectFile);
router.post('/:projectId/evaluation', evaluateProjectRules, validate, projectController.evaluateProject);
router.get('/:projectId/github', projectController.getGithubSummary);

module.exports = router;
