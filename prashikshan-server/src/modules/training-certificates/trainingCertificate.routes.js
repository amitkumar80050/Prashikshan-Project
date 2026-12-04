const express = require('express');
const trainingCertificateController = require('./trainingCertificate.controller');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');

const router = express.Router();

router.get('/verify/:certificateNumber', trainingCertificateController.verify); // public — no auth, for external verification

router.use(authenticate);
router.get('/mine', authorize('student'), trainingCertificateController.listMine);
router.get('/course/:courseId', authorize('trainer'), trainingCertificateController.listForCourse);

module.exports = router;