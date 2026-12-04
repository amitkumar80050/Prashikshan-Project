const { body } = require('express-validator');

exports.scheduleInterviewRules = [
  body('targetType').isIn(['Application', 'InternshipApplication']).withMessage('Invalid targetType'),
  body('targetId').notEmpty().withMessage('targetId is required'),
  body('scheduledAt').isISO8601().custom((date) => {
    if (new Date(date) <= new Date()) throw new Error('Interview must be scheduled in the future');
    return true;
  }),
  body('round').optional().isIn(['technical', 'hr', 'managerial', 'assessment', 'other']),
  body('durationMinutes').optional().isInt({ min: 15, max: 240 }),
  body('mode').optional().isIn(['online', 'onsite', 'phone']),
  body('link').optional().isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('interviewerIds').optional().isArray(),
];

exports.feedbackRules = [
  body('feedback').optional().isString(),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('recommendation').optional().isIn(['advance', 'hold', 'reject']),
  body('status').optional().isIn(['completed', 'cancelled', 'no_show', 'rescheduled']),
];