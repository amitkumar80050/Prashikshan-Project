const ApiError = require('../../shared/ApiError');

function validateMentorReview(req, res, next) {
  const { decision } = req.body;
  if (!['approved', 'rejected'].includes(decision)) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'decision', message: 'decision must be approved or rejected' }]));
  }
  if (decision === 'rejected' && !req.body.reason) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'reason', message: 'A rejection reason is required' }]));
  }
  return next();
}

function validateAnnouncement(req, res, next) {
  const { title, body } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!body || !body.trim()) errors.push({ field: 'body', message: 'Body is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateCmsPage(req, res, next) {
  const { slug, title, content } = req.body;
  const errors = [];
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    errors.push({ field: 'slug', message: 'slug must be lowercase letters, numbers, and hyphens only' });
  }
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!content || !content.trim()) errors.push({ field: 'content', message: 'Content is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateSetting(req, res, next) {
  const { key, value } = req.body;
  const errors = [];
  if (!key || !key.trim()) errors.push({ field: 'key', message: 'key is required' });
  if (value === undefined) errors.push({ field: 'value', message: 'value is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = { validateMentorReview, validateAnnouncement, validateCmsPage, validateSetting };