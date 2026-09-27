const express = require('express');
const candidateController = require('./candidate.controller');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const tenantScope = require('../../middlewares/tenantScope');

const router = express.Router();

router.use(authenticate, authorize('company_hr', 'recruiter', 'placement_officer', 'college_admin', 'super_admin'), tenantScope);

router.get('/', candidateController.searchCandidates);
router.get('/:studentId', candidateController.getCandidateProfile);
router.get('/:studentId/applications', candidateController.getCandidateApplications);

module.exports = router;