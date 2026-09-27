const { body } = require('express-validator');

exports.markAttendanceRules = [
  body('batchId').isMongoId().withMessage('Valid batchId is required'),
  body('date').isISO8601().withMessage('A valid date is required'),
  body('records').isArray({ min: 1 }).withMessage('records must be a non-empty array'),
  body('records.*.studentId').isMongoId(),
  body('records.*.status').isIn(['present', 'absent', 'late', 'excused']),
];