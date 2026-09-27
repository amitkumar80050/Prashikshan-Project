const { body } = require('express-validator');

exports.createCourseRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString(),
  body('category').optional().isString(),
  body('price').optional().isFloat({ min: 0 }),
];

exports.updateCourseRules = [
  body('title').optional().trim().notEmpty(),
  body('status').optional().isIn(['draft', 'published', 'archived']),
];

exports.addModuleRules = [
  body('title').trim().notEmpty().withMessage('Module title is required'),
  body('order').optional().isInt({ min: 0 }),
];

exports.addVideoRules = [
  body('title').trim().notEmpty().withMessage('Video title is required'),
  body('url').isURL().withMessage('A valid video URL is required'),
  body('durationSec').optional().isInt({ min: 0 }),
];

exports.markVideoWatchedRules = [body('batchId').optional().isMongoId()];