const { body, param } = require('express-validator');

exports.resumeAnalyzerRules = [
  body('targetRole').optional().isString(),
];

exports.skillGapRules = [
  body('targetType').isIn(['Job', 'Internship']).withMessage('targetType must be Job or Internship'),
  body('targetId').isMongoId().withMessage('Valid targetId is required'),
];

exports.careerGuidanceRules = [
  body('interests').optional().isArray(),
  body('preferredIndustries').optional().isArray(),
];

exports.startInterviewRules = [
  body('targetRole').trim().notEmpty().withMessage('targetRole is required'),
  body('difficulty').optional().isIn(['easy', 'medium', 'hard']),
];

exports.answerInterviewRules = [
  param('sessionId').isMongoId(),
  body('answer').trim().notEmpty().withMessage('answer is required'),
];

exports.chatbotRules = [body('message').trim().notEmpty().withMessage('message is required')];