const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/**
 * General API rate limiter, applied globally.
 * Stricter limiters (e.g. for /auth/login) are composed per-route
 * using the same factory to avoid brute-force attempts.
 */
const apiLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});

const translationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many translation requests, please try again later.' },
});

module.exports = { apiLimiter, authLimiter, translationLimiter };
