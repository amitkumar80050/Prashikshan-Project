const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const controller = require('./certificate.controller');

// Public verification endpoint — NO auth, used by QR codes and public verifiers
router.get('/verify/:certificateNumber', controller.verifyCertificate);

// PDF download endpoint — accessible with valid certificate ID
router.get('/:id/download', controller.downloadPdf);

// Authenticated endpoints
router.use(auth);

// Issue / generate certificates (Trainers, Mentors, Companies, Colleges, Super Admins)
router.post(
  '/',
  authorize('trainer', 'mentor', 'college_admin', 'company_hr', 'recruiter', 'super_admin'),
  controller.issueCertificate
);

// Student Wallet & statistics
router.get('/wallet', controller.getWallet);
router.get('/issued', authorize('trainer', 'mentor', 'college_admin', 'company_hr', 'recruiter', 'super_admin'), controller.getIssuedCertificates);
router.get('/stats', controller.getStats);
router.get('/wallet/:studentId', authorize('trainer', 'mentor', 'college_admin', 'company_hr', 'super_admin'), controller.getWalletForStudent);

// Single certificate inspection & revocation
router.get('/:id', controller.getCertificateById);
router.patch('/:id/revoke', authorize('college_admin', 'super_admin', 'company_hr', 'trainer'), controller.revokeCertificate);

module.exports = router;