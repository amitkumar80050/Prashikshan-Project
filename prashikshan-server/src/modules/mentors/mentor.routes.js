const express = require('express');
const mentorController = require('./mentor.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const requireRole = require('../../middlewares/rbac');
const {
  validateAssignMentee,
  validateScheduleSession,
  validateReviewProject,
  validateFeedback,
  validateWebinar,
  validateBookSession,
  validateMentorReview,
} = require('./mentor.validation');

const router = express.Router();

router.use(authenticate);

router.get('/marketplace', mentorController.listMarketplace);
router.get('/requests/mine', requireRole('mentor', 'student'), mentorController.getRequests);
router.post('/requests/:mentorId', requireRole('student'), mentorController.requestMentor);
router.post('/requests/:requestId/respond', requireRole('mentor'), mentorController.respondToRequest);
router.get('/profile/me', requireRole('mentor'), mentorController.getMyProfile);
router.put('/profile/me', requireRole('mentor'), mentorController.saveMyProfile);
router.get('/sessions/mine', requireRole('mentor', 'student'), mentorController.getMySessions);
router.patch('/sessions/:sessionId/rating', requireRole('student'), mentorController.rateSession);

// Direct Booking and Reviews for Marketplace
router.post('/sessions/book', requireRole('student', 'alumni'), validateBookSession, mentorController.bookSession);
router.get('/:mentorId/reviews', mentorController.getMentorReviews);
router.get('/:mentorId/review-eligibility', requireRole('student', 'alumni'), mentorController.checkReviewEligibility);
router.post('/:mentorId/reviews', requireRole('student', 'alumni'), validateMentorReview, mentorController.createMentorReview);
router.patch('/reviews/:reviewId/moderate', requireRole('super_admin', 'college_admin'), mentorController.moderateReview);
router.get('/:id/availability', mentorController.getAvailability);
router.put('/:id/availability', requireRole('mentor'), mentorController.updateAvailability);
router.post('/:mentorId/requests', requireRole('student'), mentorController.requestMentor);
router.patch('/:mentorId/requests', requireRole('mentor'), (req, res, next) => {
  req.params.requestId = req.body.requestId;
  return mentorController.respondToRequest(req, res, next);
});
router.patch('/sessions/:sessionId/reschedule', requireRole('mentor', 'student'), mentorController.rescheduleSession);
router.get('/assignments', requireRole('mentor', 'student'), mentorController.listAssignments);
router.post('/assignments', requireRole('mentor'), mentorController.createAssignment);
router.patch('/assignments/:id', requireRole('mentor', 'student'), mentorController.updateAssignment);
router.get('/mentees/:menteeId/progress', requireRole('mentor', 'student'), mentorController.getMenteeProgress);
router.get('/:mentorId', mentorController.getMentor);

router.use(authorize('mentor'));

router.get('/dashboard', mentorController.getDashboardSummary);

router.get('/mentees', mentorController.getMyMentees);
router.post('/mentees', validateAssignMentee, mentorController.assignMentee);
router.patch('/mentees/:assignmentId/end', mentorController.endMenteeAssignment);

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
