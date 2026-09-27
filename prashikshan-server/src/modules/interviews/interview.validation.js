const { body } = require('express-validator');

exports.scheduleInterviewRules = [
  body('targetType').isIn(['Application', 'InternshipApplication']).withMessage('Invalid targetType'),
  body('targetId').notEmpty().withMessage('targetId is required'),
  body('scheduledAt').isISO8601().withMessage('scheduledAt must be a valid date'),
  body('mode').optional().isIn(['online', 'onsite', 'phone']),
  body('interviewerIds').optional().isArray(),
];

exports.feedbackRules = [
  body('feedback').optional().isString(),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('recommendation').optional().isIn(['advance', 'hold', 'reject']),
  body('status').optional().isIn(['completed', 'cancelled', 'no_show', 'rescheduled']),
];