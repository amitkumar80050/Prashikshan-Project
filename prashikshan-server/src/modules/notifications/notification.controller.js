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

exports.markRead = catchAsync(async (req, res) => {
  const notification = await notificationService.markRead(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Notification marked read', data: notification });
});

exports.markAllRead = catchAsync(async (req, res) => {
  await notificationService.markAllRead(req.user._id.toString());
  sendSuccess(res, { message: 'All notifications marked read' });
});