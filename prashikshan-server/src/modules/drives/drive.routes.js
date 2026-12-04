const express = require('express');
const driveController = require('./drive.controller');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');

const router = express.Router();

router.use(authenticate);

const OFFICERS = ['placement_officer', 'college_admin', 'super_admin'];
const DRIVE_PARTICIPANTS = ['placement_officer', 'college_admin', 'company_hr', 'recruiter', 'super_admin'];

router.get('/reports', authorize(...OFFICERS), driveController.getReports);

router.get('/', authorize(...DRIVE_PARTICIPANTS, 'student'), driveController.list);
router.post('/', authorize(...OFFICERS), driveController.create);
router.get('/:id', authorize(...DRIVE_PARTICIPANTS, 'student'), driveController.getById);
router.put('/:id', authorize(...OFFICERS), driveController.update);
router.patch('/:id', authorize(...OFFICERS), driveController.update);

router.post('/:id/companies', authorize(...OFFICERS), driveController.attachCompany);

router.post('/:id/eligibility/evaluate', authorize(...OFFICERS), driveController.evaluateEligibility);
router.post('/:id/eligibility/override', authorize(...OFFICERS), driveController.overrideEligibility);

router.get('/:id/applications', authorize(...DRIVE_PARTICIPANTS), driveController.listApplications);
router.post('/:id/applications', authorize(...OFFICERS, 'student'), driveController.enrollApplication);
router.patch('/:id/applications', authorize(...DRIVE_PARTICIPANTS), driveController.updateApplicationsStage);
router.patch('/:id/shortlist', authorize(...DRIVE_PARTICIPANTS), driveController.shortlistApplications);

router.get('/:id/interviews', authorize(...DRIVE_PARTICIPANTS), driveController.listInterviews);
router.post('/:id/interviews', authorize(...DRIVE_PARTICIPANTS), driveController.scheduleInterview);

router.get('/:id/offers', authorize(...DRIVE_PARTICIPANTS, 'student'), driveController.listOffers);
router.post('/:id/offers', authorize(...OFFICERS, 'company_hr'), driveController.releaseOffer);
router.patch('/:id/offers/:offerId', authorize(...OFFICERS, 'student'), driveController.respondOffer);

router.get('/:id/stats', authorize(...DRIVE_PARTICIPANTS), driveController.getStats);
router.get('/:id/reports', authorize(...OFFICERS), driveController.getReports);

module.exports = router;
