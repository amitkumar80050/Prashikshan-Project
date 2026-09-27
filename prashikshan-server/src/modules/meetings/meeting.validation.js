const ApiError = require('../../shared/ApiError');

function validateScheduleMeeting(req, res, next) {
  const { title, scheduledAt } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) errors.push({ field: 'scheduledAt', message: 'Valid scheduledAt is required' });
  else if (new Date(scheduledAt) < new Date()) errors.push({ field: 'scheduledAt', message: 'Meeting time must be in the future' });

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = { validateScheduleMeeting };