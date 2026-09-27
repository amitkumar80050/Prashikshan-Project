const express = require('express');
const batchAttendanceController = require('./batchAttendance.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const { markAttendanceRules } = require('./batchAttendance.validation');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorize('trainer'),
  markAttendanceRules,
  validate,
  batchAttendanceController.markAttendance
);
router.get('/:batchId', batchAttendanceController.listForBatch);
router.get('/:batchId/by-date', batchAttendanceController.getForDate); // ?date=YYYY-MM-DD
router.get('/:batchId/students/:studentId/summary', batchAttendanceController.getStudentSummary);

module.exports = router;