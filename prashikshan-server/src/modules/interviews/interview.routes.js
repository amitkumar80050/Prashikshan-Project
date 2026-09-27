const express = require('express');
const interviewController = require('./interview.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const { scheduleInterviewRules, feedbackRules } = require('./interview.validation');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorize('company_hr', 'recruiter', 'mentor', 'placement_officer'),
  scheduleInterviewRules,
  validate,
  interviewController.scheduleInterview
);
router.get('/upcoming', interviewController.listUpcoming);
router.get('/:targetType/:targetId', interviewController.listForTarget);
router.patch(
  '/:interviewId/feedback',
  authorize('company_hr', 'recruiter', 'mentor', 'placement_officer'),
  feedbackRules,
  validate,
  interviewController.updateFeedback
);

module.exports = router;