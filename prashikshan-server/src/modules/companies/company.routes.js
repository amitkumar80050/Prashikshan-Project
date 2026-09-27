const express = require('express');
const companyController = require('./company.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { validateCreateCompany } = require('./company.validation');

const router = express.Router();

router.use(authenticate);

router.get('/me', companyController.getMyCompany);
router.post('/', authorize('company_hr', 'super_admin'), validateCreateCompany, companyController.create);
router.get('/', companyController.list);
router.get('/:id', companyController.getById);
router.patch('/:id', authorize('company_hr', 'super_admin'), companyController.update);
router.patch('/:id/verify', authorize('super_admin'), companyController.verify);

router.get('/:id/recruiters', authorize('company_hr', 'super_admin'), companyController.listRecruiters);
router.post('/:id/recruiters', authorize('company_hr', 'super_admin'), companyController.inviteRecruiter);
router.delete('/:id/recruiters/:userId', authorize('company_hr', 'super_admin'), companyController.removeRecruiter);

module.exports = router;