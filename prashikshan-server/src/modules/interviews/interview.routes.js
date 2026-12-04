const express = require('express');
const interviewController = require('./interview.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const tenantScope = require('../../middlewares/tenantScope');
const { scheduleInterviewRules, feedbackRules } = require('./interview.validation');

const router = express.Router();

router.use(authenticate, tenantScope);
router.use((req, res, next) => {
  if (req.user?.role === 'super_admin') req.tenantFilter = { superAdmin: true };
  next();
});

router.post(
  '/',
    authorize('company_hr', 'recruiter', 'mentor', 'placement_officer', 'super_admin'),
  scheduleInterviewRules,
  validate,
  interviewController.scheduleInterview
);
router.get('/upcoming', interviewController.listUpcoming);
router.get('/:targetType/:targetId', interviewController.listForTarget);
router.patch(
  '/:interviewId/feedback',
    authorize('company_hr', 'recruiter', 'mentor', 'placement_officer', 'super_admin'),
  feedbackRules,
  validate,
  interviewController.updateFeedback
);

module.exports = router;