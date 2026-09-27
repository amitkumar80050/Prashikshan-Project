const ApiError = require('../../shared/ApiError');

function validateSearchQuery(req, res, next) {
  const { q } = req.query;
  if (!q || !q.trim()) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'q', message: 'Search query "q" is required' }]));
  }
  if (q.trim().length < 2) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'q', message: 'Search query must be at least 2 characters' }]));
  }
  return next();
}

module.exports = { validateSearchQuery };