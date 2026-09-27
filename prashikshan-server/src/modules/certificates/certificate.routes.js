const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const controller = require('./certificate.controller');

router.post('/', auth, authorize('trainer', 'college_admin', 'company_hr', 'super_admin'), controller.issueCertificate);

router.get('/wallet', auth, authorize('student'), controller.getWallet);
router.get('/wallet/:studentId', auth, authorize('trainer', 'college_admin', 'super_admin'), controller.getWalletForStudent);

router.get('/:id', auth, controller.getCertificateById);
router.get('/:id/download', auth, controller.downloadPdf);
router.patch('/:id/revoke', auth, authorize('college_admin', 'super_admin'), controller.revokeCertificate);

// Public — no auth, this is the QR-scan verification endpoint
router.get('/verify/:certificateNumber', controller.verifyCertificate);

module.exports = router;