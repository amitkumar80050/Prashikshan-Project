const ApiError = require('../../shared/ApiError');

const ALLOWED_TYPES = ['Internship', 'Job', 'Company', 'College', 'ForumThread', 'User'];

function validateCreateBookmark(req, res, next) {
  const { targetType, targetId } = req.body;
  const errors = [];
  if (!ALLOWED_TYPES.includes(targetType)) {
    errors.push({ field: 'targetType', message: `targetType must be one of: ${ALLOWED_TYPES.join(', ')}` });
  }
  if (!targetId) errors.push({ field: 'targetId', message: 'targetId is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = { validateCreateBookmark };