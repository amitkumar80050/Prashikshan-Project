const ApiError = require('../../shared/ApiError');

function validateCreateThread(req, res, next) {
  const { title, body } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!body || !body.trim()) errors.push({ field: 'body', message: 'Body is required' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateCreatePost(req, res, next) {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'content', message: 'Content is required' }]));
  }
  return next();
}

module.exports = { validateCreateThread, validateCreatePost };