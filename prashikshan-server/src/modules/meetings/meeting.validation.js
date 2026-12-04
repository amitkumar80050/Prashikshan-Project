const ApiError = require('../../shared/ApiError');
const mongoose = require('mongoose');

function validateScheduleMeeting(req, res, next) {
  const { title, scheduledAt } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) errors.push({ field: 'scheduledAt', message: 'Valid scheduledAt is required' });
  else if (new Date(scheduledAt) < new Date()) errors.push({ field: 'scheduledAt', message: 'Meeting time must be in the future' });
  if (req.body.batchId && !mongoose.isValidObjectId(req.body.batchId)) {
    errors.push({ field: 'batchId', message: 'A valid batchId is required' });
  }
  if (req.body.durationMinutes !== undefined &&
    (!Number.isInteger(Number(req.body.durationMinutes)) || Number(req.body.durationMinutes) < 1 || Number(req.body.durationMinutes) > 720)) {
    errors.push({ field: 'durationMinutes', message: 'Duration must be between 1 and 720 minutes' });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = { validateScheduleMeeting };