const ApiError = require('../shared/ApiError');

/**
 * Route-level RBAC guard. Usage:
 *   router.post('/', authenticate, authorize('college_admin', 'super_admin'), controller.create)
 *
 * Kept role-list-based (rather than a full permissions table) for the
 * initial monolith; swap the check body for a DB-backed permissions
 * lookup later without touching route signatures.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
}

module.exports = authorize;
