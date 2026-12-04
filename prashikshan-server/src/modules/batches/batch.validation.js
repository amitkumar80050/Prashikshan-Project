const { body, query } = require('express-validator');

exports.createBatchRules = [
  body('courseId').isMongoId().withMessage('Valid courseId is required'),
  body('name').trim().notEmpty().withMessage('Batch name is required'),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
];

exports.addStudentsRules = [
  body('studentIds').isArray({ min: 1 }).withMessage('studentIds must be a non-empty array'),
  body('studentIds.*').isMongoId().withMessage('Each student ID must be valid'),
];

exports.availableStudentsRules = [
  query('search').trim().isLength({ min: 2, max: 80 }).withMessage('Search must be between 2 and 80 characters'),
];