const ApiError = require('../../shared/ApiError');

function validateCreateCompany(req, res, next) {
  const { name, registrationNumber } = req.body;
  const errors = [];
  if (!name || !name.trim()) errors.push({ field: 'name', message: 'Company name is required' });
  if (!registrationNumber || !registrationNumber.trim()) {
    errors.push({ field: 'registrationNumber', message: 'Registration number is required' });
  }
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = { validateCreateCompany };