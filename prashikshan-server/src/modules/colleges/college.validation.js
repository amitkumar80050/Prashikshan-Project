const ApiError = require('../../shared/ApiError');

function validateCreateCollege(req, res, next) {
  const { name, code, university } = req.body;
  const errors = [];

  if (!name || !name.trim()) errors.push({ field: 'name', message: 'College name is required' });
  if (!code || !code.trim()) errors.push({ field: 'code', message: 'College code is required' });
  if (!university || !university.trim()) errors.push({ field: 'university', message: 'University is required' });

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateDepartment(req, res, next) {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'name', message: 'Department name is required' }]));
  }
  return next();
}

function validateFacultyInvite(req, res, next) {
  const { email, firstName, lastName, role } = req.body;
  const errors = [];
  const allowedFacultyRoles = ['mentor', 'trainer', 'placement_officer'];

  if (!email) errors.push({ field: 'email', message: 'Email is required' });
  if (!firstName) errors.push({ field: 'firstName', message: 'First name is required' });
  if (!lastName) errors.push({ field: 'lastName', message: 'Last name is required' });
  if (!role || !allowedFacultyRoles.includes(role)) {
    errors.push({ field: 'role', message: `Role must be one of: ${allowedFacultyRoles.join(', ')}` });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateAttendance(req, res, next) {
  const { studentId, date, status } = req.body;
  const errors = [];

  if (!studentId) errors.push({ field: 'studentId', message: 'studentId is required' });
  if (!date || Number.isNaN(Date.parse(date))) errors.push({ field: 'date', message: 'Valid date is required' });
  if (!['present', 'absent', 'late', 'excused'].includes(status)) {
    errors.push({ field: 'status', message: 'status must be present, absent, late, or excused' });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateNotice(req, res, next) {
  const { title, content } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!content || !content.trim()) errors.push({ field: 'content', message: 'Content is required' });

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = {
  validateCreateCollege,
  validateDepartment,
  validateFacultyInvite,
  validateAttendance,
  validateNotice,
};