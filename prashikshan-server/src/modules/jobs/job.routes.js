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
} = require('./job.validation');

const router = express.Router();

router.use((req, res, next) => {
  console.log('>>> JOB ROUTE HIT:', req.method, req.originalUrl);
  console.log('>>> BODY:', JSON.stringify(req.body));
  next();
});
router.use(authenticate, tenantScope);
router.use((req, res, next) => {
  console.log('>>> PASSED authenticate+tenantScope, user role:', req.user?.role, 'company:', req.user?.company);
  next();
});

// --- Job postings ---
router.post('/', authorize('company_hr', 'recruiter'), createJobRules, validate, jobController.createJob);
router.get('/', jobController.listJobs);
router.get('/placement-stats', authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'), jobController.placementStats);
router.get('/:jobId', jobController.getJob);
router.patch('/:jobId', authorize('company_hr', 'recruiter'), updateJobRules, validate, jobController.updateJob);
router.delete('/:jobId', authorize('company_hr', 'recruiter'), jobController.deleteJob);

// --- Applications ---
router.post('/:jobId/apply', authorize('student'), applyToJobRules, validate, jobController.applyToJob);
router.get('/:jobId/applications', authorize('company_hr', 'recruiter', 'placement_officer'), jobController.listApplications);
router.get('/:jobId/applications/rank', authorize('company_hr', 'recruiter'), jobController.rankApplications);
router.patch(
  '/applications/:applicationId/status',
  authorize('company_hr', 'recruiter'),
  updateApplicationStatusRules,
  validate,
  jobController.updateApplicationStatus
);

// --- Offers ---
router.post(
  '/applications/:applicationId/offer',
  authorize('company_hr', 'recruiter'),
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