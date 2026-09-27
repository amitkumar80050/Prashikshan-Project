const express = require('express');
const assessmentController = require('./assessment.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const { createAssessmentRules, submitAssessmentRules } = require('./assessment.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('trainer'), createAssessmentRules, validate, assessmentController.createAssessment);
router.get('/course/:courseId', assessmentController.listForCourse);
router.get('/:assessmentId/attempt', authorize('student'), assessmentController.getForAttempt);
router.post(
  '/:assessmentId/submit',
  authorize('student'),
  submitAssessmentRules,
  validate,
  assessmentController.submit
);
router.get('/:assessmentId/submissions', authorize('trainer'), assessmentController.listSubmissions);
router.get('/:assessmentId/my-attempts', authorize('student'), assessmentController.myAttempts);

module.exports = router;