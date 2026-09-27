const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const courseService = require('./course.service');

exports.createCourse = catchAsync(async (req, res) => {
  const course = await courseService.createCourse(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Course created', data: course });
});

exports.listCourses = catchAsync(async (req, res) => {
  const extraFilter = req.user.role === 'trainer' ? { trainerId: req.user.id } : { status: 'published' };
  const { items, meta } = await courseService.listCourses(req.query, extraFilter);
  sendSuccess(res, { message: 'Courses list', data: items, meta });
});

exports.getCourse = catchAsync(async (req, res) => {
  const course = await courseService.getCourseById(req.params.courseId);
  sendSuccess(res, { message: 'Course details', data: course });
});

exports.updateCourse = catchAsync(async (req, res) => {
  const course = await courseService.updateCourse(req.params.courseId, req.user.id, req.body);
  sendSuccess(res, { message: 'Course updated', data: course });
});

exports.deleteCourse = catchAsync(async (req, res) => {
  await courseService.deleteCourse(req.params.courseId, req.user.id, req.user.id);
  sendSuccess(res, { message: 'Course deleted' });
});

exports.addModule = catchAsync(async (req, res) => {
  const course = await courseService.addModule(req.params.courseId, req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Module added', data: course });
});

exports.addVideo = catchAsync(async (req, res) => {
  const course = await courseService.addVideo(req.params.courseId, req.params.moduleId, req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Video added', data: course });
});

exports.markVideoWatched = catchAsync(async (req, res) => {
  const progress = await courseService.markVideoWatched(
    req.user.studentProfileId,
    req.params.courseId,
    req.params.videoId,
    req.body.batchId
  );
  sendSuccess(res, { message: 'Progress updated', data: progress });
});

exports.enrollBatch = catchAsync(async (req, res) => {
  const course = await courseService.enrollBatchInCourse(req.params.courseId, req.body.batchId);
  sendSuccess(res, { message: 'Batch enrolled in course', data: course });
});