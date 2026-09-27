/**
 * Wraps an async route handler so rejected promises are forwarded to
 * the centralized error middleware instead of requiring try/catch
 * in every controller.
 *
 * Usage: router.get('/', catchAsync(async (req, res) => { ... }));
 */
function catchAsync(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = catchAsync;
