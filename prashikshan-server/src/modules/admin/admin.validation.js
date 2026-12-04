const ApiError = require('../../shared/ApiError');
const { USER_ROLES } = require('../../utils/constants');

const ALLOWED_ROLES = Object.values(USER_ROLES);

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

function validateUserStatus(req, res, next) {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    return next(ApiError.badRequest('Validation failed', [{ field: 'isActive', message: 'isActive boolean is required' }]));
  }
  return next();
}

function validateUserRole(req, res, next) {
  const { role } = req.body;
  if (!role || !ALLOWED_ROLES.includes(role)) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'role', message: `role must be one of: ${ALLOWED_ROLES.join(', ')}` }]));
  }
  return next();
}

function validateBulkAction(req, res, next) {
  const { userIds, action, role } = req.body;
  const errors = [];
  if (!Array.isArray(userIds) || userIds.length === 0) {
    errors.push({ field: 'userIds', message: 'userIds must be a non-empty array' });
  } else if (userIds.length > 100) {
    errors.push({ field: 'userIds', message: 'Bulk operations are capped at 100 items per request' });
  }

  const allowedActions = ['activate', 'deactivate', 'change_role', 'delete'];
  if (!action || !allowedActions.includes(action)) {
    errors.push({ field: 'action', message: `action must be one of: ${allowedActions.join(', ')}` });
  }

  if (action === 'change_role' && (!role || !ALLOWED_ROLES.includes(role))) {
    errors.push({ field: 'role', message: `A valid role is required when action is change_role` });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateRoleUpdate(req, res, next) {
  const { permissions } = req.body;
  if (!Array.isArray(permissions)) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'permissions', message: 'permissions must be an array of permission codes' }]));
  }
  return next();
}

function validateComplaintResolution(req, res, next) {
  const { status } = req.body;
  if (!status || !['resolved', 'dismissed', 'in_review'].includes(status)) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'status', message: 'status must be resolved, dismissed, or in_review' }]));
  }
  return next();
}

module.exports = {
  validateMentorReview,
  validateAnnouncement,
  validateCmsPage,
  validateSetting,
  validateUserStatus,
  validateUserRole,
  validateBulkAction,
  validateRoleUpdate,
  validateComplaintResolution,
};