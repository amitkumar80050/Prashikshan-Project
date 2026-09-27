const logger = require('../config/logger');

function loadOptional(pkgName) {
  try {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    return require(pkgName);
  } catch (err) {
    logger.warn(`${pkgName} is not installed; that protection layer is disabled. Run "npm install ${pkgName}".`);
    return null;
  }
}

/**
 * Wires together every request-level security layer. Each package is
 * loaded defensively so a missing install degrades gracefully (logs a
 * warning) instead of crashing the whole server at boot.
 */
function applySecurity(app) {
  const helmet = loadOptional('helmet');
  const mongoSanitize = loadOptional('express-mongo-sanitize');
  const hpp = loadOptional('hpp');
  const xssClean = loadOptional('xss-clean');

  if (helmet) {
    app.use(
      helmet({
        contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
        crossOriginResourcePolicy: { policy: 'cross-origin' },
      })
    );
  }

  // Strips any request keys starting with '$' or containing '.' —
  // blocks NoSQL/MongoDB operator injection (e.g. { email: { $gt: '' } })
  if (mongoSanitize) {
    app.use(mongoSanitize());
  }

  // Escapes any HTML/script tags in request body/query/params —
  // blocks stored/reflected XSS from user-submitted content
  if (xssClean) {
    app.use(xssClean());
  }

  // Prevents HTTP Parameter Pollution (e.g. ?role=student&role=super_admin
  // resolving to an array and bypassing a naive equality check)
  if (hpp) {
    app.use(hpp());
  }
}

module.exports = applySecurity;