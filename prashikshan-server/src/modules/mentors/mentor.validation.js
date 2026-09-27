const ApiError = require('../../shared/ApiError');

function validateAssignMentee(req, res, next) {
  if (!req.body.menteeId) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'menteeId', message: 'menteeId is required' }]));
  }
  return next();
}

function validateScheduleSession(req, res, next) {
  const { menteeId, scheduledAt } = req.body;
  const errors = [];
  if (!menteeId) errors.push({ field: 'menteeId', message: 'menteeId is required' });
  if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) errors.push({ field: 'scheduledAt', message: 'Valid scheduledAt is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateReviewProject(req, res, next) {
  const { rating, comments } = req.body;
  const errors = [];
  if (!rating || rating < 1 || rating > 5) errors.push({ field: 'rating', message: 'rating must be between 1 and 5' });
  if (!comments || !comments.trim()) errors.push({ field: 'comments', message: 'comments is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateFeedback(req, res, next) {
  const { menteeId, content } = req.body;
  const errors = [];
  if (!menteeId) errors.push({ field: 'menteeId', message: 'menteeId is required' });
  if (!content || !content.trim()) errors.push({ field: 'content', message: 'content is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateWebinar(req, res, next) {
  const { title, scheduledAt } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'title is required' });
  if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) errors.push({ field: 'scheduledAt', message: 'Valid scheduledAt is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = {
  validateAssignMentee,
  validateScheduleSession,
  validateReviewProject,
  validateFeedback,
  validateWebinar,
};