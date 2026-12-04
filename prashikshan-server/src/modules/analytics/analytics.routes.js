const express = require('express');
const analyticsController = require('./analytics.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const tenantScope = require('../../middlewares/tenantScope');
const { dateRangeRules, exportRules } = require('./analytics.validation');

const router = express.Router();

router.use(authenticate, tenantScope);

// 1. Placements Analytics
router.get(
  '/placements',
  authorize('placement_officer', 'college_admin', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.placementAnalytics
);

// 2. Internships Analytics
router.get(
  '/internships',
  authorize('placement_officer', 'college_admin', 'company_hr', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.internshipAnalytics
);

// 3. Student Performance Analytics
router.get(
  '/student/performance',
  authorize('student', 'mentor', 'placement_officer', 'college_admin', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.studentPerformance
);
router.get(
  '/student/:studentId/performance',
  authorize('mentor', 'placement_officer', 'college_admin', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.studentPerformance
);

// 4. Company Recruitment Analytics
router.get(
  '/company',
  authorize('company_hr', 'recruiter', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.companyAnalytics
);
router.get(
  '/company/:companyId',
  authorize('super_admin'),
  dateRangeRules,
  validate,
  analyticsController.companyAnalytics
);

// 5. College Operations Analytics
router.get(
  '/college',
  authorize('college_admin', 'placement_officer', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.collegeAnalytics
);
router.get(
  '/college/:collegeId',
  authorize('super_admin'),
  dateRangeRules,
  validate,
  analyticsController.collegeAnalytics
);

// 6. Trainer Operations Analytics
router.get(
  '/trainer',
  authorize('trainer', 'super_admin'),
  dateRangeRules,
  validate,
  analyticsController.trainerAnalytics
);

// 7. AI & Admin Reports
router.get('/ai-reports', authorize('super_admin'), dateRangeRules, validate, analyticsController.aiReports);
router.get('/admin-reports', authorize('super_admin'), dateRangeRules, validate, analyticsController.adminReports);

// 8. Role-scoped Export (CSV / JSON)
router.get('/export', exportRules, validate, analyticsController.exportReport);

module.exports = router;