const { query } = require('express-validator');

exports.dateRangeRules = [
  query('from').optional().isISO8601().withMessage('from must be a valid ISO date'),
  query('to').optional().isISO8601().withMessage('to must be a valid ISO date'),
  query('department').optional().isString().trim(),
];

exports.exportRules = [
  query('from').optional().isISO8601().withMessage('from must be a valid ISO date'),
  query('to').optional().isISO8601().withMessage('to must be a valid ISO date'),
  query('type')
    .optional()
    .isIn(['placements', 'internships', 'student', 'company', 'admin', 'trainer', 'college'])
    .withMessage('Invalid export type'),
  query('format')
    .optional()
    .isIn(['csv', 'json'])
    .withMessage('Format must be csv or json'),
];