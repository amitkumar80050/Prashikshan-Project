/**
 * Standard operational error used across all controllers/services.
 * Thrown errors of this type are handled by the centralized error middleware
 * and returned in the platform's consistent response envelope with machine codes.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = [], code = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.code = code || ApiError.getDefaultCode(statusCode);
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static getDefaultCode(statusCode) {
    switch (statusCode) {
      case 400: return 'BAD_REQUEST';
      case 401: return 'AUTH_UNAUTHORIZED';
      case 403: return 'AUTH_FORBIDDEN';
      case 404: return 'RESOURCE_NOT_FOUND';
      case 409: return 'RESOURCE_CONFLICT';
      case 422: return 'VALIDATION_FAILED';
      default: return statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'ERROR';
    }
  }

  static badRequest(message, errors = [], code = 'BAD_REQUEST') {
    return new ApiError(400, message, errors, code);
  }

  static unauthorized(message = 'Unauthorized', code = 'AUTH_UNAUTHORIZED') {
    return new ApiError(401, message, [], code);
  }

  static forbidden(message = 'Forbidden', code = 'AUTH_FORBIDDEN') {
    return new ApiError(403, message, [], code);
  }

  static notFound(message = 'Resource not found', code = 'RESOURCE_NOT_FOUND') {
    return new ApiError(404, message, [], code);
  }

  static conflict(message = 'Conflict', code = 'RESOURCE_CONFLICT') {
    return new ApiError(409, message, [], code);
  }

  static internal(message = 'Internal server error', code = 'INTERNAL_SERVER_ERROR') {
    return new ApiError(500, message, [], code);
  }
}

module.exports = ApiError;
