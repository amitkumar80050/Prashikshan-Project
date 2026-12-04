const ApiError = require('../../shared/ApiError');
const mongoose = require('mongoose');

const VALID_CATEGORIES = ['general', 'academics', 'internships', 'placements', 'projects', 'career', 'tech_talk', 'announcements'];
const VALID_REASONS = ['spam', 'harassment', 'inappropriate', 'misinformation', 'other'];

function validateCreateQuestion(req, res, next) {
  const { title, body, category, tags } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length < 5) {
    errors.push({ field: 'title', message: 'Title must be at least 5 characters long' });
  } else if (title.trim().length > 200) {
    errors.push({ field: 'title', message: 'Title cannot exceed 200 characters' });
  }

  if (!body || typeof body !== 'string' || body.trim().length < 15) {
    errors.push({ field: 'body', message: 'Body must be at least 15 characters long' });
  }

  if (category && !VALID_CATEGORIES.includes(category)) {
    errors.push({ field: 'category', message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}` });
  }

  if (tags && !Array.isArray(tags)) {
    errors.push({ field: 'tags', message: 'Tags must be an array of strings' });
  } else if (tags && tags.length > 5) {
    errors.push({ field: 'tags', message: 'Maximum 5 tags are allowed' });
  }

  if (errors.length) return next(ApiError.badRequest('Question validation failed', errors));
  return next();
}

function validateCreateAnswer(req, res, next) {
  const { content } = req.body;
  if (!content || typeof content !== 'string' || content.trim().length < 10) {
    return next(ApiError.badRequest('Answer content must be at least 10 characters long', [
      { field: 'content', message: 'Answer content must be at least 10 characters long' }
    ]));
  }
  return next();
}

function validateCreateComment(req, res, next) {
  const { targetType, targetId, content } = req.body;
  const errors = [];

  if (!['question', 'answer'].includes(targetType)) {
    errors.push({ field: 'targetType', message: 'targetType must be either question or answer' });
  }
  if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
    errors.push({ field: 'targetId', message: 'Valid targetId is required' });
  }
  if (!content || typeof content !== 'string' || content.trim().length < 2) {
    errors.push({ field: 'content', message: 'Comment content must be at least 2 characters long' });
  } else if (content.trim().length > 1000) {
    errors.push({ field: 'content', message: 'Comment cannot exceed 1000 characters' });
  }

  if (errors.length) return next(ApiError.badRequest('Comment validation failed', errors));
  return next();
}

function validateVote(req, res, next) {
  const { value, type } = req.body;
  let normalizedValue = value;

  if (type !== undefined) {
    if (type === 'up') normalizedValue = 1;
    else if (type === 'down') normalizedValue = -1;
    else if (type === 'unvote') normalizedValue = 0;
  }

  if (![1, -1, 0].includes(normalizedValue)) {
    return next(ApiError.badRequest('Vote value must be 1, -1, or 0 (or type must be up, down, or unvote)'));
  }
  req.normalizedVoteValue = normalizedValue;
  return next();
}

function validateReport(req, res, next) {
  const { targetType, targetId, reason, description } = req.body;
  const errors = [];

  if (!['question', 'answer', 'comment'].includes(targetType)) {
    errors.push({ field: 'targetType', message: 'targetType must be question, answer, or comment' });
  }
  if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
    errors.push({ field: 'targetId', message: 'Valid targetId is required' });
  }
  if (!reason || !VALID_REASONS.includes(reason)) {
    errors.push({ field: 'reason', message: `Reason must be one of: ${VALID_REASONS.join(', ')}` });
  }
  if (description && description.length > 500) {
    errors.push({ field: 'description', message: 'Description cannot exceed 500 characters' });
  }

  if (errors.length) return next(ApiError.badRequest('Report validation failed', errors));
  return next();
}

// Backward compatibility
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

module.exports = {
  validateCreateQuestion,
  validateCreateAnswer,
  validateCreateComment,
  validateVote,
  validateReport,
  validateCreateThread,
  validateCreatePost,
};