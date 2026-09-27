const express = require('express');
const analyticsController = require('./analytics.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const tenantScope = require('../../middlewares/tenantScope');
const { dateRangeRules } = require('./analytics.validation');

const router = express.Router();

router.use(authenticate, tenantScope);

router.get(
  '/placements',
  authorize('placement_officer', 'college_admin', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.placementAnalytics
);

router.get(
  '/internships',
  authorize('placement_officer', 'college_admin', 'company_hr', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.internshipAnalytics
);

router.get(
  '/student/performance',
  authorize('student', 'mentor', 'placement_officer', 'college_admin', 'super_admin'),
  analyticsController.studentPerformance
);
router.get(
  '/student/:studentId/performance',
  authorize('mentor', 'placement_officer', 'college_admin', 'super_admin'),
  analyticsController.studentPerformance
);

router.get(
  '/company',
  authorize('company_hr', 'recruiter'),
  analyticsController.companyAnalytics
);
router.get(
  '/company/:companyId',
  authorize('super_admin'),
  analyticsController.companyAnalytics
);

router.get('/ai-reports', authorize('super_admin'), dateRangeRules, validate, analyticsController.aiReports);
router.get('/admin-reports', authorize('super_admin'), analyticsController.adminReports);

module.exports = router;