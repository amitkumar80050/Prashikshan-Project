const express = require('express');
const jobController = require('./job.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const tenantScope = require('../../middlewares/tenantScope');
const {
  createJobRules,
  updateJobRules,
  applyToJobRules,
  updateApplicationStatusRules,
  issueOfferRules,
  offerResponseRules,
  listJobsRules,
  recruiterNoteRules,
  assignRecruitmentAssessmentRules,
  submitRecruitmentAssessmentRules,
  reviewRecruitmentAssessmentRules,
} = require('./job.validation');

const router = express.Router();

router.use(authenticate, tenantScope);
router.use((req, res, next) => {
  if (req.user?.role === 'super_admin') req.tenantFilter = { superAdmin: true };
  next();
});

// --- Job postings ---
router.post('/', authorize('company_hr', 'recruiter', 'super_admin'), createJobRules, validate, jobController.createJob);
router.get('/placement-stats', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), jobController.placementStats);
router.get('/', listJobsRules, validate, jobController.listJobs);
router.get('/:jobId', jobController.getJob);
router.patch('/:jobId', authorize('company_hr', 'recruiter', 'super_admin'), updateJobRules, validate, jobController.updateJob);
router.delete('/:jobId', authorize('company_hr', 'recruiter', 'super_admin'), jobController.deleteJob);

// --- Applications ---
router.post('/:jobId/apply', authorize('student'), applyToJobRules, validate, jobController.applyToJob);
router.get('/:jobId/applications', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), jobController.listApplications);
router.get('/:jobId/recruitment-analytics', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), jobController.recruitmentAnalytics);
router.get('/:jobId/applications/rank', authorize('company_hr', 'recruiter', 'super_admin'), jobController.rankApplications);
router.patch(
  '/applications/:applicationId/status',
  authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'),
  updateApplicationStatusRules,
  validate,
  jobController.updateApplicationStatus
);
router.post('/applications/:applicationId/notes', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), recruiterNoteRules, validate, jobController.addRecruiterNote);
router.post('/applications/:applicationId/assessment', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), assignRecruitmentAssessmentRules, validate, jobController.assignRecruitmentAssessment);
router.patch('/applications/:applicationId/assessment/submit', authorize('student'), submitRecruitmentAssessmentRules, validate, jobController.submitRecruitmentAssessment);
router.patch('/applications/:applicationId/assessment/review', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), reviewRecruitmentAssessmentRules, validate, jobController.reviewRecruitmentAssessment);

// --- Offers ---
router.post(
  '/applications/:applicationId/offer',
  authorize('company_hr', 'recruiter', 'super_admin'),
  issueOfferRules,
  validate,
  jobController.issueOffer
);

router.get('/applications/mine', authorize('student'), jobController.myApplications);


router.post(
  '/applications/:applicationId/offer/respond',
  authorize('student'),
  offerResponseRules,
  validate,
  jobController.respondToOffer
);

module.exports = router;