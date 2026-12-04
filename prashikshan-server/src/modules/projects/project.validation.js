const { body } = require('express-validator');

const projectFields = () => [
  body('title').trim().isLength({ min: 3, max: 160 }).withMessage('Title must be between 3 and 160 characters'),
  body('description').trim().isLength({ min: 20, max: 10000 }).withMessage('Description must be between 20 and 10000 characters'),
  body('skills').optional().isArray({ max: 20 }).withMessage('Add no more than 20 skills'),
  body('skills.*').optional().isString().trim().isLength({ min: 1, max: 60 }),
  body('durationWeeks').optional({ values: 'falsy' }).isInt({ min: 1, max: 104 }).toInt(),
  body('teamSize').optional({ values: 'falsy' }).isInt({ min: 1, max: 50 }).toInt(),
  body('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']),
  body('startDate').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('deadline').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('category').optional({ values: 'falsy' }).isString().trim().isLength({ max: 80 }),
  body('githubRepoUrl')
    .optional({ values: 'falsy' })
    .trim()
    .custom((val) => {
      if (!val || /^https?:\/\/(?:www\.)?github\.com\/?$/i.test(val) || /^github\.com\/?$/i.test(val)) return true;
      const match = val.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
      if (!match) {
        throw new Error('Please enter a valid GitHub repository URL (e.g. https://github.com/owner/repository)');
      }
      return true;
    }),
  body('mentorId').optional({ values: 'falsy' }).isMongoId(),
];

exports.createProjectRules = [
  ...projectFields(),
  body('status').optional().isIn(['draft', 'open']),
  body().custom((value) => {
    if (value.startDate && value.deadline && new Date(value.deadline) < new Date(value.startDate)) {
      throw new Error('Deadline must be on or after the start date');
    }
    return true;
  }),
];

exports.updateProjectRules = [
  body('title').optional().trim().isLength({ min: 3, max: 160 }),
  body('description').optional().trim().isLength({ min: 20, max: 10000 }),
  body('skills').optional().isArray({ max: 20 }),
  body('skills.*').optional().isString().trim().isLength({ min: 1, max: 60 }),
  body('durationWeeks').optional({ values: 'falsy' }).isInt({ min: 1, max: 104 }).toInt(),
  body('teamSize').optional({ values: 'falsy' }).isInt({ min: 1, max: 50 }).toInt(),
  body('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']),
  body('startDate').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('deadline').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('category').optional({ values: 'falsy' }).isString().trim().isLength({ max: 80 }),
  body('githubRepoUrl')
    .optional({ values: 'falsy' })
    .trim()
    .custom((val) => {
      if (!val || /^https?:\/\/(?:www\.)?github\.com\/?$/i.test(val) || /^github\.com\/?$/i.test(val)) return true;
      const match = val.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
      if (!match) {
        throw new Error('Please enter a valid GitHub repository URL (e.g. https://github.com/owner/repository)');
      }
      return true;
    }),
  body('mentorId').optional({ values: 'falsy' }).isMongoId(),
  body('status').optional().isIn([
    'draft', 'open', 'in_progress', 'review', 'completed', 'on_hold', 'cancelled', 'submitted', 'reviewed',
  ]),
  body('expectedUpdatedAt').optional().isISO8601(),
  body().custom((value) => {
    if (value.startDate && value.deadline && new Date(value.deadline) < new Date(value.startDate)) {
      throw new Error('Deadline must be on or after the start date');
    }
    return true;
  }),
];

exports.applyToProjectRules = [
  body('coverLetter').optional().isString().trim().isLength({ max: 3000 }),
  body('skills').optional().isArray({ max: 20 }),
  body('skills.*').optional().isString().trim().isLength({ min: 1, max: 60 }),
];

exports.reviewApplicationRules = [
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected'),
];

exports.addTeamMemberRules = [body('studentId').isMongoId().withMessage('Valid studentId is required')];

exports.createMilestoneRules = [
  body('title').trim().isLength({ min: 2, max: 160 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().toDate(),
];

exports.updateMilestoneRules = [
  body('title').optional().trim().isLength({ min: 2, max: 160 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('status').optional().isIn(['pending', 'in_progress', 'done']),
];

exports.createTaskRules = [
  body('title').trim().isLength({ min: 2, max: 160 }),
  body('description').optional().isString().trim().isLength({ max: 4000 }),
  body('status').optional().isIn(['todo', 'in_progress', 'review', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('assigneeId').optional({ values: 'falsy' }).isMongoId(),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('order').optional().isInt({ min: 0 }).toInt(),
];

exports.updateTaskRules = [
  body('title').optional().trim().isLength({ min: 2, max: 160 }),
  body('description').optional().isString().trim().isLength({ max: 4000 }),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('assigneeId').optional({ values: 'falsy' }).isMongoId(),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().toDate(),
  body('expectedUpdatedAt').optional().isISO8601(),
];

exports.moveTaskRules = [
  body('status').isIn(['todo', 'in_progress', 'review', 'done']).withMessage('Invalid column'),
  body('order').isInt({ min: 0 }).toInt().withMessage('order must be a non-negative integer'),
  body('expectedUpdatedAt').optional().isISO8601(),
];

exports.addCommentRules = [
  body('text').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be between 1 and 2000 characters'),
];

exports.evaluateProjectRules = [
  body('score').isFloat({ min: 0, max: 100 }).toFloat(),
  body('feedback').optional().isString().trim().isLength({ max: 5000 }),
  body('strengths').optional().isArray({ max: 20 }),
  body('strengths.*').optional().isString().trim().isLength({ min: 1, max: 200 }),
  body('improvements').optional().isArray({ max: 20 }),
  body('improvements.*').optional().isString().trim().isLength({ min: 1, max: 200 }),
];
