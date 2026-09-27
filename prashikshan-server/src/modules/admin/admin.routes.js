const express = require('express');
const adminController = require('./admin.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { validateMentorReview, validateAnnouncement, validateCmsPage, validateSetting } = require('./admin.validation');

const router = express.Router();

router.use(authenticate);
router.use(authorize('super_admin')); // everything below is super_admin only, except announcements GET

router.get('/summary', adminController.getPlatformOverview);
router.get('/overview', adminController.getPlatformOverview);

router.get('/mentors/pending', adminController.listPendingMentors);
router.patch('/mentors/:id/review', validateMentorReview, adminController.reviewMentor);

router.get('/companies/pending', adminController.listPendingCompanies);
router.patch('/companies/:id/verify', adminController.verifyCompany);

router.patch('/users/:id/deactivate', adminController.deactivateUser);
router.patch('/users/:id/reactivate', adminController.reactivateUser);

router.get('/audit-logs', adminController.listAuditLogs);
router.get('/activity-logs', adminController.listActivityLogs);

router.post('/announcements', validateAnnouncement, adminController.createAnnouncement);
router.patch('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

router.post('/cms/pages', validateCmsPage, adminController.upsertCmsPage);
router.get('/cms/pages', adminController.listCmsPages);
router.delete('/cms/pages/:slug', adminController.deleteCmsPage);

router.get('/settings', adminController.getAllSettings);
router.post('/settings', validateSetting, adminController.upsertSetting);
router.delete('/settings/:key', adminController.deleteSetting);

module.exports = router;