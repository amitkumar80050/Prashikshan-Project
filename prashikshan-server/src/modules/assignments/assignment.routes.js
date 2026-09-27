const express = require('express');
const assignmentController = require('./assignment.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const {
  createAssignmentRules,
  submitAssignmentRules,
  gradeAssignmentRules,
} = require('./assignment.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('trainer'), createAssignmentRules, validate, assignmentController.createAssignment);
router.get('/course/:courseId', assignmentController.listForCourse);
router.post(
  '/:assignmentId/submit',
  authorize('student'),
  submitAssignmentRules,
  validate,
  assignmentController.submit
);
router.get('/:assignmentId/submissions', authorize('trainer'), assignmentController.listSubmissions);
router.get('/:assignmentId/my-submission', authorize('student'), assignmentController.mySubmission);
router.patch(
  '/submissions/:submissionId/grade',
  authorize('trainer'),
  gradeAssignmentRules,
  validate,
  assignmentController.grade
);

module.exports = router;