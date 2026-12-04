const logger = require('../config/logger');
const ApiError = require('../shared/ApiError');
const env = require('../config/env');

/**
 * Converts known error types (Mongoose validation/cast/duplicate-key, JWT errors)
 * into ApiError so every response — expected or not — uses the same envelope.
 */
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return ApiError.badRequest('Validation failed', errors);
  }

  if (err.name === 'CastError') {
    return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return ApiError.conflict(`Duplicate value for field: ${field}`);
  }

  if (err.name === 'JsonWebTokenError') return ApiError.unauthorized('Invalid token');
  if (err.name === 'TokenExpiredError') return ApiError.unauthorized('Token expired');
  if (err.name === 'SyntaxError' || err.status === 400) {
    return ApiError.badRequest(err.message || 'Malformed request syntax');
  }

  return ApiError.internal(err.message || 'Something went wrong');
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const apiError = normalizeError(err);

  if (!apiError.isOperational || apiError.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} — ${err.stack || err.message}`);
  }

  res.status(apiError.statusCode).json({
    success: false,
    message: apiError.message,
    code: apiError.code,
    errors: apiError.errors,
    ...(env.nodeEnv === 'development' ? { stack: err.stack } : {}),
  });
}

module.exports = errorHandler;
