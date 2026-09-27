const Notification = require('../../models/Notification');
const { sendEmail } = require('../../utils/email');
const { emitToUser } = require('../../utils/socketEmitter');
const logger = require('../../config/logger');

/**
 * Central notification creator — used by chat, applications, mentorship,
 * forums, meetings, etc. Always creates the in-app record; optionally
 * emails and always pushes a real-time socket event if the user is online.
 */
exports.create = async ({ recipient, type, title, body, link, sendEmailToo = false, recipientEmail, recipientName }) => {
  const notification = await Notification.create({ recipient, type, title, body, link });

  emitToUser(recipient, 'notification:new', notification);

  if (sendEmailToo && recipientEmail) {
    try {
      await sendEmail({
        to: recipientEmail,
        subject: title,
        html: `<p>Hi ${recipientName || ''},</p><p>${body || title}</p>${link ? `<p><a href="${link}">View details</a></p>` : ''}`,
      });
    } catch (err) {
      logger.warn(`Notification email failed for ${recipientEmail}: ${err.message}`);
    }
  }

  return notification;
};

exports.listForUser = async (userId, { page = 1, limit = 20, unreadOnly }) => {
  const query = { recipient: userId };
  if (unreadOnly === 'true') query.isRead = false;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Notification.countDocuments(query),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  };
};

exports.markRead = async (id, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  return notification;
};

exports.markAllRead = async (userId) => {
  await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true, readAt: new Date() });
};