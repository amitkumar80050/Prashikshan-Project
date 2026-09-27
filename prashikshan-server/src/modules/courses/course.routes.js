const express = require('express');
const courseController = require('./course.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const {
  createCourseRules,
  updateCourseRules,
  addModuleRules,
  addVideoRules,
  markVideoWatchedRules,
} = require('./course.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('trainer'), createCourseRules, validate, courseController.createCourse);
router.get('/', courseController.listCourses);
router.get('/:courseId', courseController.getCourse);
router.patch('/:courseId', authorize('trainer'), updateCourseRules, validate, courseController.updateCourse);
router.delete('/:courseId', authorize('trainer'), courseController.deleteCourse);

router.post('/:courseId/modules', authorize('trainer'), addModuleRules, validate, courseController.addModule);
router.post(
  '/:courseId/modules/:moduleId/videos',
  authorize('trainer'),
  addVideoRules,
  validate,
  courseController.addVideo
);
router.post(
  '/:courseId/videos/:videoId/watched',
  authorize('student'),
  markVideoWatchedRules,
  validate,
  courseController.markVideoWatched
);

router.post('/:courseId/enroll-batch', authorize('trainer', 'college_admin'), courseController.enrollBatch);

module.exports = router;