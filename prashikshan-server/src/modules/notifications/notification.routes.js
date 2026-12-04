const express = require('express');
const notificationController = require('./notification.controller');
const authenticate = require('../../middlewares/auth');

const router = express.Router();

router.use(authenticate);

// Preferences routes (must precede /:id)
router.get('/preferences', notificationController.getPreferences);
router.patch('/preferences', notificationController.updatePreferences);
router.put('/preferences', notificationController.updatePreferences);

// Unread count
router.get('/unread-count', notificationController.getUnreadCount);

// Bulk operations (must precede /:id)
router.patch('/read-all', notificationController.markAllRead);
router.patch('/mark-all-read', notificationController.markAllRead);
router.delete('/clear-read', notificationController.clearRead);
router.delete('/', notificationController.clearRead);

// Notifications list & single operations
router.get('/', notificationController.list);
router.patch('/:id/read', notificationController.markRead);
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;