const crypto = require('crypto');
const ApiError = require('../shared/ApiError');

const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_HEADER_NAME = 'x-xsrf-token';

/**
 * Double-submit cookie pattern: issue a random token as a *readable*
 * (non-httpOnly) cookie; the frontend must echo it back in a custom
 * header on state-changing requests. A cross-site attacker can trigger
 * a request that auto-sends cookies, but can't read the cookie's value
 * to also set the matching header — so the request fails verification.
 *
 * Only actually matters for the two endpoints that authenticate via
 * cookie alone (logout, refresh-token) — everything else requires a
 * Bearer token in the Authorization header, which cross-site requests
 * can't forge in the first place.
 */
function issueCsrfToken(req, res, next) {
  const token = crypto.randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false, // must be readable by frontend JS to echo back
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.locals.csrfToken = token;
  next();
}

function verifyCsrfToken(req, res, next) {
  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers[CSRF_HEADER_NAME];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(ApiError.forbidden('CSRF token missing or invalid'));
  }
  return next();
}

module.exports = { issueCsrfToken, verifyCsrfToken, CSRF_COOKIE_NAME, CSRF_HEADER_NAME };