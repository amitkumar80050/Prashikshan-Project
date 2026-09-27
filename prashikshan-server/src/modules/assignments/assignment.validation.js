const { body } = require('express-validator');

exports.createAssignmentRules = [
  body('courseId').isMongoId().withMessage('Valid courseId is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('dueDate').isISO8601().withMessage('A valid dueDate is required'),
  body('maxMarks').optional().isInt({ min: 1 }),
];

exports.submitAssignmentRules = [body('fileUrl').notEmpty().withMessage('fileUrl is required')];

exports.gradeAssignmentRules = [
  body('marksAwarded').isFloat({ min: 0 }).withMessage('marksAwarded is required'),
  body('feedback').optional().isString(),
];