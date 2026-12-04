const { body } = require('express-validator');

exports.createAssessmentRules = [
  body('courseId').isMongoId().withMessage('Valid courseId is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('questions').isArray({ min: 1 }).withMessage('At least one question is required'),
  body('questions.*.text').trim().notEmpty(),
  body('questions.*.options').isArray({ min: 2 }).withMessage('Each question needs at least 2 options'),
  body('questions.*.options.*').isString().withMessage('Answer options must be text'),
  body('questions.*.correctOptionIndex').isInt({ min: 0 }),
  body('passingScore').optional().isInt({ min: 0, max: 100 }),
  body('durationMinutes').optional().isInt({ min: 1, max: 720 }),
  body('maxAttempts').optional().isInt({ min: 1, max: 20 }),
];

exports.submitAssessmentRules = [
  body('answers').isArray({ min: 1 }).withMessage('answers must be a non-empty array'),
  body('answers.*.questionId').isMongoId(),
  body('answers.*.selectedOptionIndex').isInt({ min: 0 }),
];