const { body } = require('express-validator');

exports.createAssignmentRules = [
  body('courseId').isMongoId().withMessage('Valid courseId is required'),
  body('batchId').optional().isMongoId().withMessage('Valid batchId is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('dueDate')
    .isISO8601().withMessage('A valid dueDate is required')
    .bail()
    .custom((value) => {
      if (new Date(value) <= new Date()) throw new Error('Due date must be in the future');
      return true;
    }),
  body('maxMarks').optional().isInt({ min: 1 }),
  body('attachmentUrl').optional({ checkFalsy: true }).isURL({ protocols: ['https'], require_protocol: true }),
];

exports.submitAssignmentRules = [
  body('fileUrl').isURL({ protocols: ['https'], require_protocol: true }).withMessage('A secure HTTPS file URL is required'),
];

exports.gradeAssignmentRules = [
  body('marksAwarded').isFloat({ min: 0 }).withMessage('marksAwarded is required'),
  body('feedback').optional().isString(),
];