const { body } = require('express-validator');

exports.createBatchRules = [
  body('courseId').isMongoId().withMessage('Valid courseId is required'),
  body('name').trim().notEmpty().withMessage('Batch name is required'),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
];

exports.addStudentsRules = [
  body('studentIds').isArray({ min: 1 }).withMessage('studentIds must be a non-empty array'),
];