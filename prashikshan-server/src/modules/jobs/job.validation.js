const { body, query } = require('express-validator');

exports.createJobRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('skillsRequired').optional().isArray().withMessage('skillsRequired must be an array'),
  body('driveType').optional().isIn(['campus', 'off_campus', 'pool']),
  body('eligibility.minCgpa').optional().isFloat({ min: 0, max: 10 }),
  body('openings').optional().isInt({ min: 1 }),
  body('applicationDeadline').optional().isISO8601().withMessage('applicationDeadline must be a valid date'),
];

exports.updateJobRules = [
  body('title').optional().trim().notEmpty(),
  body('status').optional().isIn(['draft', 'open', 'closed']),
];

exports.applyToJobRules = [
  body('resumeSnapshotUrl').notEmpty().withMessage('Resume is required to apply'),
  body('coverLetter').optional().isString(),
];

exports.updateApplicationStatusRules = [
  body('status')
    .isIn([
      'under_review', 'shortlisted', 'interview_scheduled', 'interview_completed',
      'offered', 'rejected', 'withdrawn',
    ])
    .withMessage('Invalid status value'),
  body('note').optional().isString(),
];

exports.issueOfferRules = [
  body('salary').isFloat({ min: 0 }).withMessage('Salary is required'),
  body('joiningDate').isISO8601().withMessage('joiningDate must be a valid date'),
  body('letterUrl').optional().isString(),
];

exports.offerResponseRules = [
  body('response').isIn(['accept', 'decline']).withMessage('response must be accept or decline'),
];

exports.listJobsRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];