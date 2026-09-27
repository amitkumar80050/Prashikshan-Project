const express = require('express');
const meetingController = require('./meeting.controller');
const authenticate = require('../../middlewares/auth');
const { validateScheduleMeeting } = require('./meeting.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', validateScheduleMeeting, meetingController.schedule);
router.get('/', meetingController.listMine);
router.get('/:id', meetingController.getById);
router.patch('/:id/start', meetingController.start);
router.patch('/:id/complete', meetingController.complete);
router.patch('/:id/cancel', meetingController.cancel);

module.exports = router;