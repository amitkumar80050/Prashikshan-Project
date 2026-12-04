const { body, param, query } = require('express-validator');

exports.createTeamRules = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Team name must be between 2 and 100 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('project').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid project ID'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Maximum 10 tags allowed'),
  body('tags.*').optional().isString().trim().isLength({ min: 1, max: 40 }),
];

exports.updateTeamRules = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Team name must be between 2 and 100 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('status').optional().isIn(['active', 'archived', 'completed']).withMessage('Invalid status'),
  body('tags').optional().isArray({ max: 10 }),
  body('tags.*').optional().isString().trim().isLength({ min: 1, max: 40 }),
];

exports.addMemberRules = [
  body().custom((value) => {
    if (!value.email && !value.userId) {
      throw new Error('Either user email or userId is required to add a team member');
    }
    return true;
  }),
  body('email').optional().isEmail().withMessage('Invalid email address'),
  body('userId').optional().isMongoId().withMessage('Invalid userId'),
  body('role').optional().isIn(['leader', 'member', 'mentor', 'viewer']).withMessage('Role must be leader, member, mentor, or viewer'),
];

exports.updateMemberRoleRules = [
  body('role').isIn(['leader', 'member', 'mentor', 'viewer']).withMessage('Role must be leader, member, mentor, or viewer'),
];

exports.createTaskRules = [
  body('title').trim().isLength({ min: 2, max: 180 }).withMessage('Task title must be between 2 and 180 characters'),
  body('description').optional().trim().isLength({ max: 4000 }).withMessage('Description cannot exceed 4000 characters'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Priority must be low, medium, high, or urgent'),
  body('status').optional().isIn(['todo', 'in_progress', 'review', 'done']).withMessage('Invalid status'),
  body('assignee').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid assignee ID'),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().toDate().withMessage('Invalid due date format'),
  body('tags').optional().isArray({ max: 10 }),
];

exports.updateTaskRules = [
  body('title').optional().trim().isLength({ min: 2, max: 180 }).withMessage('Task title must be between 2 and 180 characters'),
  body('description').optional().trim().isLength({ max: 4000 }),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('status').optional().isIn(['todo', 'in_progress', 'review', 'done']),
  body('assignee').optional({ values: 'null' }),
  body('dueDate').optional({ values: 'null' }),
  body('tags').optional().isArray({ max: 10 }),
];

exports.moveTaskRules = [
  body('status').isIn(['todo', 'in_progress', 'review', 'done']).withMessage('Invalid status'),
  body('targetOrder').optional().isInt({ min: 0 }).withMessage('Target order must be a non-negative integer'),
];

exports.addCommentRules = [
  body('text').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be between 1 and 2000 characters'),
];

exports.sendMessageRules = [
  body('content').optional().trim().isLength({ max: 5000 }),
  body('type').optional().isIn(['text', 'file', 'system']),
];
