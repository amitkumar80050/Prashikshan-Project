const ApiError = require('../../shared/ApiError');
const { USER_ROLES } = require('../../utils/constants');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateUpdateProfile(req, res, next) {
  const { firstName, lastName, phone, bio } = req.body;
  const errors = [];

  if (firstName !== undefined && !firstName.trim()) errors.push({ field: 'firstName', message: 'First name cannot be empty' });
  if (lastName !== undefined && !lastName.trim()) errors.push({ field: 'lastName', message: 'Last name cannot be empty' });
  if (phone !== undefined && phone && !/^[0-9+\-\s()]{7,15}$/.test(phone)) {
    errors.push({ field: 'phone', message: 'Invalid phone number format' });
  }
  if (bio !== undefined && bio.length > 500) errors.push({ field: 'bio', message: 'Bio must be under 500 characters' });

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateRoleAssignment(req, res, next) {
  const { role } = req.body;
  if (!role || !Object.values(USER_ROLES).includes(role)) {
    return next(ApiError.badRequest('Invalid role', [{ field: 'role', message: 'Must be one of: ' + Object.values(USER_ROLES).join(', ') }]));
  }
  return next();
}

function validateListQuery(req, res, next) {
  const { page, limit } = req.query;
  const errors = [];

  if (page !== undefined && (Number.isNaN(Number(page)) || Number(page) < 1)) {
    errors.push({ field: 'page', message: 'page must be a positive integer' });
  }
  if (limit !== undefined && (Number.isNaN(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)) {
    errors.push({ field: 'limit', message: 'limit must be between 1 and 100' });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = { validateUpdateProfile, validateRoleAssignment, validateListQuery };