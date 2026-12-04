const ApiError = require('../../shared/ApiError');

function validateCreateDirectChat(req, res, next) {
  if (!req.body.userId) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'userId', message: 'userId is required' }]));
  }
  return next();
}

function validateCreateGroupChat(req, res, next) {
  const { title, participantIds } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Group title is required' });
  if (!Array.isArray(participantIds) || participantIds.length < 2) {
    errors.push({ field: 'participantIds', message: 'At least 2 participants are required for a group' });
  }
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateSendMessage(req, res, next) {
  const { content, attachmentUrl, attachment } = req.body;
  if (!content?.trim() && !attachmentUrl && !attachment?.url) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'content', message: 'Message content or attachment is required' }]));
  }
  if (content && content.length > 5000) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'content', message: 'Message cannot exceed 5000 characters' }]));
  }
  return next();
}

function validateCreateTeamChat(req, res, next) {
  if (!req.params.teamId && !req.body.teamId) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'teamId', message: 'teamId is required' }]));
  }
  return next();
}

module.exports = {
  validateCreateDirectChat,
  validateCreateGroupChat,
  validateSendMessage,
  validateCreateTeamChat,
};