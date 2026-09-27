const ApiError = require('../../shared/ApiError');

function validateCreateInternship(req, res, next) {
  const { title, description, duration, location, applicationDeadline } = req.body;
  const errors = [];

  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!description || !description.trim()) errors.push({ field: 'description', message: 'Description is required' });
  if (!duration?.value) errors.push({ field: 'duration', message: 'Duration value is required' });
  if (!location?.mode) errors.push({ field: 'location', message: 'Location mode is required' });
  if (!applicationDeadline || Number.isNaN(Date.parse(applicationDeadline))) {
    errors.push({ field: 'applicationDeadline', message: 'Valid application deadline is required' });
  } else if (new Date(applicationDeadline) < new Date()) {
    errors.push({ field: 'applicationDeadline', message: 'Deadline must be in the future' });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateApply(req, res, next) {
  const { coverNote } = req.body;
  if (coverNote && coverNote.length > 1000) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'coverNote', message: 'Cover note must be under 1000 characters' }]));
  }
  return next();
}

function validateStatusChange(req, res, next) {
  const { status } = req.body;
  const allowed = ['shortlisted', 'interviewing', 'selected', 'rejected'];
  if (!allowed.includes(status)) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'status', message: `status must be one of: ${allowed.join(', ')}` }]));
  }
  return next();
}

function validateDailyLog(req, res, next) {
  const { date, tasksCompleted } = req.body;
  const errors = [];
  if (!date || Number.isNaN(Date.parse(date))) errors.push({ field: 'date', message: 'Valid date is required' });
  if (!tasksCompleted || !tasksCompleted.trim()) errors.push({ field: 'tasksCompleted', message: 'Tasks completed is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateWeeklyReport(req, res, next) {
  const { weekNumber, startDate, endDate, summary } = req.body;
  const errors = [];
  if (!weekNumber || weekNumber < 1) errors.push({ field: 'weekNumber', message: 'weekNumber is required' });
  if (!startDate || Number.isNaN(Date.parse(startDate))) errors.push({ field: 'startDate', message: 'Valid startDate is required' });
  if (!endDate || Number.isNaN(Date.parse(endDate))) errors.push({ field: 'endDate', message: 'Valid endDate is required' });
  if (!summary || !summary.trim()) errors.push({ field: 'summary', message: 'Summary is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateAttendance(req, res, next) {
  const { entries } = req.body;
  if (!Array.isArray(entries) || entries.length === 0) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'entries', message: 'entries must be a non-empty array' }]));
  }
  return next();
}

function validateCompletionFeedback(req, res, next) {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'rating', message: 'rating must be between 1 and 5' }]));
  }
  return next();
}

function validateOffer(req, res, next) {
  const { position, startDate, joiningDeadline } = req.body;
  const errors = [];
  if (!position || !position.trim()) errors.push({ field: 'position', message: 'position is required' });
  if (!startDate || Number.isNaN(Date.parse(startDate))) errors.push({ field: 'startDate', message: 'Valid startDate is required' });
  if (!joiningDeadline || Number.isNaN(Date.parse(joiningDeadline))) errors.push({ field: 'joiningDeadline', message: 'Valid joiningDeadline is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateOfferResponse(req, res, next) {
  const { decision } = req.body;
  if (!['accept', 'reject'].includes(decision)) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'decision', message: 'decision must be accept or reject' }]));
  }
  return next();
}

function validateEvaluation(req, res, next) {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'rating', message: 'rating must be between 1 and 5' }]));
  }
  return next();
}

module.exports = {
  validateCreateInternship,
  validateApply,
  validateStatusChange,
  validateDailyLog,
  validateWeeklyReport,
  validateAttendance,
  validateCompletionFeedback,
  validateOffer,
  validateOfferResponse,
  validateEvaluation,
};
