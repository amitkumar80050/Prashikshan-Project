const AuditLog = require('../models/AuditLog');
const logger = require('../config/logger');

/**
 * Fire-and-forget audit logging — never blocks or fails the calling
 * request if the log write itself has an issue.
 */
async function logAction({ actor, action, targetType, targetId, metadata, ip }) {
  try {
    await AuditLog.create({ actor, action, targetType, targetId, metadata, ip });
  } catch (err) {
    logger.error(`Failed to write audit log for action "${action}": ${err.message}`);
  }
}

module.exports = { logAction };