const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const notificationService = require('./notification.service');

exports.list = catchAsync(async (req, res) => {
  const result = await notificationService.listForUser(req.user._id.toString(), req.query);
  sendSuccess(res, {
    message: 'Notifications retrieved',
    data: result.notifications,
    meta: { ...result.pagination, unreadCount: result.unreadCount },
  });
});

exports.getUnreadCount = catchAsync(async (req, res) => {
  const result = await notificationService.getUnreadCount(req.user._id.toString());
  sendSuccess(res, { data: result });
});

exports.markRead = catchAsync(async (req, res) => {
  const notification = await notificationService.markRead(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Notification marked read', data: notification });
});

exports.markAllRead = catchAsync(async (req, res) => {
  await notificationService.markAllRead(req.user._id.toString());
  sendSuccess(res, { message: 'All notifications marked read' });
});

exports.deleteNotification = catchAsync(async (req, res) => {
  const result = await notificationService.deleteNotification(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Notification deleted', data: result });
});

exports.clearRead = catchAsync(async (req, res) => {
  const result = await notificationService.clearReadNotifications(req.user._id.toString());
  sendSuccess(res, { message: 'Read notifications cleared', data: result });
});

exports.getPreferences = catchAsync(async (req, res) => {
  const prefs = await notificationService.getPreferences(req.user._id.toString());
  sendSuccess(res, { message: 'Notification preferences retrieved', data: prefs });
});

exports.updatePreferences = catchAsync(async (req, res) => {
  const prefs = await notificationService.updatePreferences(req.user._id.toString(), req.body);
  sendSuccess(res, { message: 'Notification preferences updated', data: prefs });
});