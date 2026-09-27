const { validationResult } = require('express-validator');
const logger = require('./config/logger');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn(`VALIDATION FAILED on ${req.method} ${req.originalUrl}: ${JSON.stringify(errors.array())}`);
    logger.warn(`Request body was: ${JSON.stringify(req.body)}`);
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = validate;
