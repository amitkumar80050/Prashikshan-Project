const { body } = require('express-validator');

exports.createProjectRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString(),
  body('githubRepoUrl').optional().isURL().withMessage('githubRepoUrl must be a valid URL'),
  body('mentorId').optional().isMongoId(),
  body('teamMemberIds').optional().isArray(),
];

exports.updateProjectRules = [
  body('title').optional().trim().notEmpty(),
  body('status').optional().isIn(['active', 'completed', 'on_hold']),
  body('githubRepoUrl').optional().isURL(),
];

exports.addTeamMemberRules = [body('studentId').isMongoId().withMessage('Valid studentId is required')];

exports.createMilestoneRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('dueDate').optional().isISO8601(),
];

exports.createTaskRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('status').optional().isIn(['todo', 'in_progress', 'review', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('assigneeId').optional().isMongoId(),
  body('dueDate').optional().isISO8601(),
];

exports.moveTaskRules = [
  body('status').isIn(['todo', 'in_progress', 'review', 'done']).withMessage('Invalid column'),
  body('order').isInt({ min: 0 }).withMessage('order must be a non-negative integer'),
];

exports.addCommentRules = [body('text').trim().notEmpty().withMessage('Comment text is required')];