const ApiError = require('../../shared/ApiError');

function validateAssignMentee(req, res, next) {
  if (!req.body.menteeId) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'menteeId', message: 'menteeId is required' }]));
  }
  return next();
}

function validateScheduleSession(req, res, next) {
  const { menteeId, scheduledAt, durationMinutes = 30, agenda } = req.body;
  const errors = [];
  if (!menteeId) errors.push({ field: 'menteeId', message: 'menteeId is required' });
  if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) errors.push({ field: 'scheduledAt', message: 'Valid scheduledAt is required' });
  if (!Number.isInteger(Number(durationMinutes)) || Number(durationMinutes) < 15 || Number(durationMinutes) > 180) errors.push({ field: 'durationMinutes', message: 'durationMinutes must be between 15 and 180' });
  if (agenda && (typeof agenda !== 'string' || agenda.length > 1000)) errors.push({ field: 'agenda', message: 'agenda must be 1000 characters or fewer' });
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

function validateBookSession(req, res, next) {
  const { mentorId, scheduledAt, durationMinutes = 30, agenda } = req.body;
  const errors = [];
  if (!mentorId) errors.push({ field: 'mentorId', message: 'mentorId is required' });
  if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) errors.push({ field: 'scheduledAt', message: 'Valid future scheduledAt is required' });
  else if (new Date(scheduledAt) <= new Date()) errors.push({ field: 'scheduledAt', message: 'Session must be scheduled in the future' });
  if (!Number.isInteger(Number(durationMinutes)) || Number(durationMinutes) < 15 || Number(durationMinutes) > 180) {
    errors.push({ field: 'durationMinutes', message: 'durationMinutes must be between 15 and 180' });
  }
  if (agenda && (typeof agenda !== 'string' || agenda.length > 1000)) {
    errors.push({ field: 'agenda', message: 'agenda must be 1000 characters or fewer' });
  }
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateMentorReview(req, res, next) {
  const { rating, comment, strengths } = req.body;
  const errors = [];
  const numRating = Number(rating);
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    errors.push({ field: 'rating', message: 'Rating must be an integer between 1 and 5' });
  }
  if (!comment || typeof comment !== 'string' || comment.trim().length < 5 || comment.trim().length > 2000) {
    errors.push({ field: 'comment', message: 'Comment is required and must be between 5 and 2000 characters' });
  }
  if (strengths && (!Array.isArray(strengths) || strengths.some((s) => typeof s !== 'string' || s.length > 60))) {
    errors.push({ field: 'strengths', message: 'Strengths must be an array of short text tags' });
  }
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = {
  validateAssignMentee,
  validateScheduleSession,
  validateReviewProject,
  validateFeedback,
  validateWebinar,
  validateBookSession,
  validateMentorReview,
};
