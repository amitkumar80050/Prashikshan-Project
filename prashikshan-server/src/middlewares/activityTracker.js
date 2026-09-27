const ActivityLog = require('../models/ActivityLog');
const logger = require('../config/logger');

/**
 * Fire-and-forget request logger. Never blocks the response and never
 * throws into the request cycle — a logging failure should never take
 * down an otherwise-successful API call.
 */
function activityTracker(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;

    ActivityLog.create({
      user: req.user?._id,
      method: req.method,
      path: req.originalUrl.split('?')[0],
      statusCode: res.statusCode,
      durationMs,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch((err) => {
      logger.error(`Failed to write activity log: ${err.message}`);
    });
  });

  next();
}

module.exports = activityTracker;