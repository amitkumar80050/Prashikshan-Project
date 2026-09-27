const express = require('express');
const mentorController = require('./mentor.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const {
  validateAssignMentee,
  validateScheduleSession,
  validateReviewProject,
  validateFeedback,
  validateWebinar,
} = require('./mentor.validation');

const router = express.Router();

router.use(authenticate);
router.use(authorize('mentor'));

router.get('/dashboard', mentorController.getDashboardSummary);

router.get('/mentees', mentorController.getMyMentees);
router.post('/mentees', validateAssignMentee, mentorController.assignMentee);
router.patch('/mentees/:assignmentId/end', mentorController.endMenteeAssignment);

router.get('/sessions/mine', mentorController.getMySessions);
router.post('/sessions', validateScheduleSession, mentorController.scheduleSession);
router.patch('/sessions/:sessionId/complete', mentorController.completeSession);
router.patch('/sessions/:sessionId/cancel', mentorController.cancelSession);

router.get('/projects', mentorController.getMyProjects);
router.post('/projects/:projectId/reviews', validateReviewProject, mentorController.reviewProject);
router.get('/projects/:projectId/reviews', mentorController.getProjectReviews);

router.post('/feedback', validateFeedback, mentorController.giveFeedback);
router.get('/feedback/mine', mentorController.getMyGivenFeedback);

router.post('/webinars', validateWebinar, mentorController.scheduleWebinar);
router.get('/webinars/mine', mentorController.getMyWebinars);

module.exports = router;