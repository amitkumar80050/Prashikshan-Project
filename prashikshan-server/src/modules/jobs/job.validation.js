const { body, query } = require('express-validator');

exports.createJobRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('jobType').optional().isIn(['full-time', 'part-time', 'contract', 'remote']),
  body('workMode').optional().isIn(['remote', 'onsite', 'hybrid']),
  body('skillsRequired').optional().isArray().withMessage('skillsRequired must be an array'),
  body('driveType').optional().isIn(['campus', 'off_campus', 'pool']),
  body('eligibility.minCGPA').optional().isFloat({ min: 0, max: 10 }),
  body('salaryRange.min').optional().isFloat({ min: 0 }),
  body('salaryRange.max').optional().isFloat({ min: 0 }),
  body('salaryRange').optional().custom((range) => {
    if (range.min != null && range.max != null && Number(range.min) > Number(range.max)) {
      throw new Error('Minimum salary cannot exceed maximum salary');
    }
    return true;
  }),
  body('experienceRequired.min').optional().isFloat({ min: 0 }),
  body('experienceRequired.max').optional().isFloat({ min: 0 }),
  body('experienceRequired').optional().custom((range) => {
    if (range.min != null && range.max != null && Number(range.min) > Number(range.max)) {
      throw new Error('Minimum experience cannot exceed maximum experience');
    }
    return true;
  }),
  body('openings').optional().isInt({ min: 1 }),
  body('applicationDeadline').optional().isISO8601().custom((date) => {
    if (new Date(date) < new Date()) throw new Error('Application deadline must be in the future');
    return true;
  }),
];

exports.updateJobRules = [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('jobType').optional().isIn(['full-time', 'part-time', 'contract', 'remote']),
  body('workMode').optional().isIn(['remote', 'onsite', 'hybrid']),
  body('skillsRequired').optional().isArray(),
  body('openings').optional().isInt({ min: 1 }),
  body('salaryRange.min').optional().isFloat({ min: 0 }),
  body('salaryRange.max').optional().isFloat({ min: 0 }),
  body('salaryRange').optional().custom((range) => {
    if (range.min != null && range.max != null && Number(range.min) > Number(range.max)) {
      throw new Error('Minimum salary cannot exceed maximum salary');
    }
    return true;
  }),
  body('experienceRequired.min').optional().isFloat({ min: 0 }),
  body('experienceRequired.max').optional().isFloat({ min: 0 }),
  body('experienceRequired').optional().custom((range) => {
    if (range.min != null && range.max != null && Number(range.min) > Number(range.max)) {
      throw new Error('Minimum experience cannot exceed maximum experience');
    }
    return true;
  }),
  body('eligibility.minCGPA').optional().isFloat({ min: 0, max: 10 }),
  body('applicationDeadline').optional().isISO8601(),
  body('status').optional().isIn(['draft', 'open', 'closed']),
];

exports.applyToJobRules = [
  body('resumeSnapshotUrl').isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('A valid HTTP(S) resume URL is required'),
  body('coverLetter').optional().isString(),
];

exports.updateApplicationStatusRules = [
  body('status')
    .isIn([
      'under_review', 'shortlisted', 'assessment_pending', 'assessment_completed',
      'interview_scheduled', 'interview_completed', 'selected', 'joining', 'placed',
      'rejected', 'withdrawn',
    ])
    .withMessage('Invalid status value'),
  body('expectedStatus').isIn([
    'applied', 'under_review', 'shortlisted', 'assessment_pending', 'assessment_completed',
    'interview_scheduled', 'interview_completed', 'selected', 'offered', 'offer_accepted',
    'offer_declined', 'joining', 'placed', 'rejected', 'withdrawn',
  ]).withMessage('Current candidate status is required'),
  body('note').optional().isString(),
];

exports.recruiterNoteRules = [
  body('text').trim().notEmpty().isLength({ max: 3000 }),
];

exports.assignRecruitmentAssessmentRules = [
  body('title').trim().notEmpty().isLength({ max: 160 }),
  body('instructions').trim().notEmpty().isLength({ max: 5000 }),
  body('dueAt').isISO8601().custom((date) => {
    if (new Date(date) <= new Date()) throw new Error('Assessment deadline must be in the future');
    return true;
  }),
  body('expectedStatus').isIn(['shortlisted', 'assessment_pending']),
];

exports.submitRecruitmentAssessmentRules = [
  body().custom((value) => {
    if (!value.submissionUrl && !value.submissionText) throw new Error('Provide a submission link or written response');
    return true;
  }),
  body('submissionUrl').optional().isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('submissionText').optional().isString().isLength({ max: 10000 }),
];

exports.reviewRecruitmentAssessmentRules = [
  body('score').isFloat({ min: 0, max: 100 }),
  body('feedback').trim().notEmpty().isLength({ max: 3000 }),
];

exports.issueOfferRules = [
  body('salary').isFloat({ min: 0 }).withMessage('Salary is required'),
  body('joiningDate').isISO8601().custom((date) => {
    if (new Date(date) < new Date()) throw new Error('Joining date cannot be in the past');
    return true;
  }),
  body('letterUrl').optional().isString(),
];

exports.offerResponseRules = [
  body('response').isIn(['accept', 'decline']).withMessage('response must be accept or decline'),
];

exports.listJobsRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('jobType').optional().isIn(['full-time', 'part-time', 'contract', 'remote']),
  query('workMode').optional().isIn(['remote', 'onsite', 'hybrid']),
  query('minSalary').optional().isFloat({ min: 0 }),
  query('maxSalary').optional().isFloat({ min: 0 }),
  query('minExperience').optional().isFloat({ min: 0 }),
  query('maxExperience').optional().isFloat({ min: 0 }),
  query('location').optional().isString(),
  query('skills').optional().isString(),
];