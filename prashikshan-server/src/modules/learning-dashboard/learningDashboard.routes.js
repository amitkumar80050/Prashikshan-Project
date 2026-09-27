const express = require('express');
const learningDashboardController = require('./learningDashboard.controller');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');

const router = express.Router();

router.use(authenticate);

router.get('/student', authorize('student'), learningDashboardController.studentDashboard);
router.get('/instructor', authorize('trainer'), learningDashboardController.instructorDashboard);

module.exports = router;