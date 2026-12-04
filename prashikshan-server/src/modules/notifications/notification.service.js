const Notification = require('../../models/Notification');
const NotificationPreference = require('../../models/NotificationPreference');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const { sendEmail } = require('../../utils/email');
const { emitToUser } = require('../../utils/socketEmitter');
const logger = require('../../config/logger');

function mapTypeToCategory(type) {
  if (['application_update'].includes(type)) return 'applications';
  if (['interview', 'interview_scheduled'].includes(type)) return 'interviews';
  if (['message', 'mention'].includes(type)) return 'messages';
  if (['mentorship'].includes(type)) return 'mentorship';
  if (['course', 'course_update', 'class_reminder', 'assignment_deadline'].includes(type)) return 'courses';
  if (['certificate_issued'].includes(type)) return 'certificates';
  if (['new_posting', 'job_alert'].includes(type)) return 'jobs';
  return 'system';
}

async function sendEmailWithRetry(mailOptions, maxRetries = 2) {
  let attempt = 0;
  while (attempt <= maxRetries) {
    try {
      await sendEmail(mailOptions);
      return true;
    } catch (err) {
      attempt++;
      if (attempt > maxRetries) {
        logger.warn(`Notification email failed after ${attempt} attempts to ${mailOptions.to}: ${err.message}`);
        return false;
      }
    }
  }
  return false;
}

/**
 * Central notification creator — used by chat, applications, mentorship,
 * forums, meetings, jobs, courses, etc.
 * Checks recipient channel preferences, delivers across channels with retry,
 * and emits real-time socket events.
 */
exports.create = async ({
  recipient,
  type,
  title,
  body,
  link,
  priority = 'medium',
  metadata = {},
  sendEmailToo = false,
  recipientEmail,
  recipientName,
}) => {
  const category = mapTypeToCategory(type);
  const prefs = await exports.getPreferences(recipient);

  const isChannelEnabled = (channel) => {
    if (!prefs.channels[channel]) return false;
    const catConfig = prefs.categories[category];
    return catConfig ? catConfig[channel] : true;
  };

  const deliveryStatus = {
    in_app: isChannelEnabled('in_app') ? 'sent' : 'skipped',
    email: 'pending',
    push: isChannelEnabled('push') ? 'sent' : 'skipped',
  };

  const notification = await Notification.create({
    recipient,
    type,
    title,
    body,
    link,
    priority,
    metadata,
    channel: 'in_app',
    deliveryStatus,
  });

  // 1. Real-time In-App Push via Socket.io
  if (isChannelEnabled('in_app')) {
    emitToUser(recipient, 'notification:new', notification);
  }

  // 2. Email Delivery with Preference & Explicit Flag Check
  const shouldEmail = sendEmailToo || isChannelEnabled('email');
  if (shouldEmail) {
    let targetEmail = recipientEmail;
    let targetName = recipientName;

    if (!targetEmail) {
      const user = await User.findById(recipient).select('email firstName lastName');
      if (user) {
        targetEmail = user.email;
        targetName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      }
    }

    if (targetEmail) {
      const emailSuccess = await sendEmailWithRetry({
        to: targetEmail,
        subject: title,
        html: `<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eaeaea; rounded: 8px;">
          <h2 style="color: #4f46e5;">Prashikshan Platform</h2>
          <p>Hi ${targetName || 'there'},</p>
          <p style="font-size: 15px; color: #1e293b;">${body || title}</p>
          ${link ? `<p><a href="${link}" style="display: inline-block; background-color: #4f46e5; color: white; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-size: 13px;">View in Prashikshan</a></p>` : ''}
          <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
          <p style="font-size: 11px; color: #64748b;">Manage your notification preferences in Prashikshan Settings.</p>
        </div>`,
      });

      notification.deliveryStatus.email = emailSuccess ? 'sent' : 'failed';
      await notification.save();
    } else {
      notification.deliveryStatus.email = 'skipped';
      await notification.save();
    }
  } else {
    notification.deliveryStatus.email = 'skipped';
    await notification.save();
  }

  return notification;
};

exports.listForUser = async (userId, { page = 1, limit = 20, unreadOnly, type, priority, search }) => {
  const query = { recipient: userId };
  if (unreadOnly === 'true' || unreadOnly === true) query.isRead = false;
  if (type) query.type = type;
  if (priority) query.priority = priority;

  if (search && String(search).trim()) {
    const term = String(search).trim();
    query.$or = [
      { title: { $regex: term, $options: 'i' } },
      { body: { $regex: term, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Notification.countDocuments(query),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  };
};

exports.getUnreadCount = async (userId) => {
  const count = await Notification.countDocuments({ recipient: userId, isRead: false });
  return { unreadCount: count, count };
};

exports.markRead = async (id, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notification) {
    throw ApiError.notFound('Notification not found or access denied');
  }

  const unreadCount = await Notification.countDocuments({ recipient: userId, isRead: false });
  emitToUser(userId, 'notification:read', { id, unreadCount });

  return notification;
};

exports.markAllRead = async (userId) => {
  await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true, readAt: new Date() });
  emitToUser(userId, 'notification:read_all', { unreadCount: 0 });
  return { success: true };
};

exports.deleteNotification = async (id, userId) => {
  const result = await Notification.findOneAndDelete({ _id: id, recipient: userId });
  if (!result) {
    throw ApiError.notFound('Notification not found or access denied');
  }
  return { success: true };
};

exports.clearReadNotifications = async (userId) => {
  await Notification.deleteMany({ recipient: userId, isRead: true });
  return { success: true };
};

exports.getPreferences = async (userId) => {
  let prefs = await NotificationPreference.findOne({ user: userId });
  if (!prefs) {
    prefs = await NotificationPreference.create({ user: userId });
  }
  return prefs;
};

exports.updatePreferences = async (userId, data) => {
  const allowedUpdates = {};
  if (data.channels) allowedUpdates.channels = data.channels;
  if (data.categories) allowedUpdates.categories = data.categories;
  if (data.doNotDisturb) allowedUpdates.doNotDisturb = data.doNotDisturb;

  const prefs = await NotificationPreference.findOneAndUpdate(
    { user: userId },
    { $set: allowedUpdates },
    { new: true, upsert: true, runValidators: true }
  );
  return prefs;
};