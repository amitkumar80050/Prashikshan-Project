const express = require('express');
const adminController = require('./admin.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const {
  validateMentorReview,
  validateAnnouncement,
  validateCmsPage,
  validateSetting,
  validateUserStatus,
  validateUserRole,
  validateBulkAction,
  validateRoleUpdate,
  validateComplaintResolution,
} = require('./admin.validation');

const router = express.Router();

// All admin endpoints require authentication and super_admin authorization
router.use(authenticate);
router.use(authorize('super_admin'));

// Platform Overview & Statistics
router.get('/summary', adminController.getPlatformOverview);
router.get('/overview', adminController.getPlatformOverview);

// User Management
router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', validateUserStatus, adminController.updateUserStatus);
router.patch('/users/:id/role', validateUserRole, adminController.updateUserRole);
router.post('/users/bulk', validateBulkAction, adminController.bulkUserAction);
router.patch('/users/:id/deactivate', adminController.deactivateUser);
router.patch('/users/:id/reactivate', adminController.reactivateUser);

// Verification Queues: Colleges, Companies, Mentors, Trainers
router.get('/colleges/pending', adminController.listPendingColleges);
router.patch('/colleges/:id/verify', adminController.verifyCollege);

router.get('/companies/pending', adminController.listPendingCompanies);
router.patch('/companies/:id/verify', adminController.verifyCompany);

router.get('/mentors/pending', adminController.listPendingMentors);
router.patch('/mentors/:id/review', validateMentorReview, adminController.reviewMentor);

router.get('/trainers/pending', adminController.listPendingTrainers);
router.patch('/trainers/:id/verify', adminController.verifyTrainer);

// Roles & Permissions (RBAC Matrix)
router.get('/roles', adminController.getRolesAndPermissions);
router.patch('/roles/:role', validateRoleUpdate, adminController.updateRolePermissions);

// Complaints & Grievance Reports
router.get('/complaints', adminController.listComplaints);
router.patch('/complaints/:id/resolve', validateComplaintResolution, adminController.resolveComplaint);

// Audit & Activity Logs
router.get('/audit-logs', adminController.listAuditLogs);
router.get('/activity-logs', adminController.listActivityLogs);

// Announcements
router.get('/announcements', adminController.listAnnouncements);
router.post('/announcements', validateAnnouncement, adminController.createAnnouncement);
router.patch('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

// CMS Pages
router.post('/cms/pages', validateCmsPage, adminController.upsertCmsPage);
router.get('/cms/pages', adminController.listCmsPages);
router.delete('/cms/pages/:slug', adminController.deleteCmsPage);

// Platform Settings & Configuration
router.get('/settings', adminController.getAllSettings);
router.patch('/settings', validateSetting, adminController.upsertSetting);
router.post('/settings', validateSetting, adminController.upsertSetting);
router.delete('/settings/:key', adminController.deleteSetting);

// Content Governance, Cross-Module Reports, System Config & AI Triage
router.get('/content', adminController.listContentCatalog);
router.patch('/content/:type/:id', adminController.moderateContentItem);
router.get('/reports', adminController.getPlatformReports);
router.get('/config', adminController.getAllSettings);
router.post('/config', validateSetting, adminController.upsertSetting);
router.put('/config', validateSetting, adminController.upsertSetting);
router.post('/ai/triage-summary', adminController.getAiTriageSummary);

module.exports = router;
