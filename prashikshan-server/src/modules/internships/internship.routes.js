const express = require('express');
const internshipController = require('./internship.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const {
  validateCreateInternship,
  validateApply,
  validateStatusChange,
  validateDailyLog,
  validateWeeklyReport,
  validateAttendance,
  validateOffer, 
  validateOfferResponse, 
  validateEvaluation,
  validateCompletionFeedback,
} = require('./internship.validation');

const router = express.Router();

router.use(authenticate);




router.post('/applications/:applicationId/offer', authorize('company_hr', 'recruiter'), validateOffer, internshipController.issueOffer);
router.get('/applications/:applicationId/offer', internshipController.getOffer);
router.patch('/applications/:applicationId/offer/respond', authorize('student'), validateOfferResponse, internshipController.respondToOffer);

router.post('/applications/:applicationId/evaluation', authorize('mentor'), validateEvaluation, internshipController.submitMentorEvaluation);
router.get('/applications/:applicationId/evaluation', internshipController.getEvaluation);

router.get('/applications/:applicationId/timeline', internshipController.getTimeline);

// --- Tracking Tasks ---
router.get('/applications/:applicationId/tasks', internshipController.listTasks);
router.post('/applications/:applicationId/tasks', internshipController.addTask);
router.patch('/applications/:applicationId/tasks/:taskId', internshipController.updateTask);

// --- Postings ---
router.post('/', authorize('company_hr', 'recruiter'), validateCreateInternship, internshipController.create);
router.get('/', internshipController.list); // public listing — no role check, deadline/status filtered in service
router.get('/analytics/company', authorize('company_hr', 'recruiter'), internshipController.getAnalytics);
router.get('/:id', internshipController.getById);
router.patch('/:id', authorize('company_hr', 'recruiter'), internshipController.update);
router.patch('/:id/publish', authorize('company_hr', 'recruiter'), internshipController.publish);
router.patch('/:id/close', authorize('company_hr', 'recruiter'), internshipController.close);
router.delete('/:id', authorize('company_hr', 'super_admin'), internshipController.remove);

// --- Applications ---
router.post('/:id/apply', authorize('student'), validateApply, internshipController.apply);
router.get('/:id/applications', authorize('company_hr', 'recruiter', 'super_admin'), internshipController.listApplicationsForPosting);
router.get('/applications/me', authorize('student'), internshipController.listMyApplications);
router.patch('/applications/:applicationId/withdraw', authorize('student'), internshipController.withdraw);
router.patch(
  '/applications/:applicationId/status',
  authorize('company_hr', 'recruiter'),
  validateStatusChange,
  internshipController.updateApplicationStatus
);
router.patch('/applications/:applicationId/mentor', authorize('company_hr', 'college_admin', 'placement_officer'), internshipController.assignMentor);

// --- Daily logs ---
router.post('/applications/:applicationId/logs', authorize('student'), validateDailyLog, internshipController.submitDailyLog);
router.get('/applications/:applicationId/logs', internshipController.listDailyLogs);
router.patch('/logs/:logId/review', authorize('mentor', 'company_hr', 'recruiter'), internshipController.reviewDailyLog);

// --- Weekly reports ---
router.post('/applications/:applicationId/reports', authorize('student'), validateWeeklyReport, internshipController.submitWeeklyReport);
router.get('/applications/:applicationId/reports', internshipController.listWeeklyReports);
router.patch('/reports/:reportId/review', authorize('mentor', 'company_hr', 'recruiter'), internshipController.reviewWeeklyReport);

// --- Attendance ---
router.post(
  '/applications/:applicationId/attendance',
  authorize('mentor', 'company_hr', 'recruiter'),
  validateAttendance,
  internshipController.markAttendance
);
router.get('/applications/:applicationId/attendance', internshipController.getAttendanceSummary);

// --- Completion ---
router.post(
  '/applications/:applicationId/feedback',
  authorize('company_hr', 'recruiter'),
  validateCompletionFeedback,
  internshipController.submitCompanyFeedback
);
router.post('/applications/:applicationId/complete', authorize('company_hr', 'recruiter'), internshipController.completeInternship);

module.exports = router;