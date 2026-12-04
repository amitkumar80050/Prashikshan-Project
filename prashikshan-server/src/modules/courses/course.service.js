const Course = require('../../models/Course');
const Batch = require('../../models/Batch');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');
const progressTracker = require('../../utils/progressTracker');

exports.createCourse = (trainerId, payload) => Course.create({ ...payload, trainerId });

exports.listCourses = async (reqQuery, extraFilter = {}) => {
  const { items, meta } = await buildQuery(Course, { ...reqQuery, ...extraFilter }, {
    searchFields: ['title', 'description'],
  });
  return { items, meta };
};

exports.getCourseById = async (courseId, user) => {
  const course = await Course.findById(courseId).populate('trainerId', 'name avatarUrl');
  if (!course) throw ApiError.notFound('Course not found');
  if (user.role === 'trainer' && course.trainerId._id.toString() !== user.id.toString()) {
    throw ApiError.notFound('Course not found');
  }
  if (user.role !== 'trainer' && course.status !== 'published') {
    throw ApiError.notFound('Course not found');
  }
  return course;
};

exports.updateCourse = async (courseId, trainerId, payload) => {
  const allowed = ['title', 'description', 'category', 'thumbnailUrl', 'price', 'status'];
  const updates = Object.fromEntries(Object.entries(payload).filter(([key]) => allowed.includes(key)));
  const course = await Course.findOneAndUpdate({ _id: courseId, trainerId }, { $set: updates }, { new: true, runValidators: true });
  if (!course) throw ApiError.notFound('Course not found');
  return course;
};

exports.deleteCourse = async (courseId, trainerId, userId) => {
  const course = await Course.findOne({ _id: courseId, trainerId });
  if (!course) throw ApiError.notFound('Course not found');
  await course.softDelete(userId);
};

exports.addModule = async (courseId, trainerId, payload) => {
  const course = await Course.findOne({ _id: courseId, trainerId });
  if (!course) throw ApiError.notFound('Course not found');
  course.modules.push({ ...payload, order: payload.order ?? course.modules.length });
  await course.save();
  return course;
};

exports.addVideo = async (courseId, moduleId, trainerId, payload) => {
  const course = await Course.findOne({ _id: courseId, trainerId });
  if (!course) throw ApiError.notFound('Course not found');
  const courseModule = course.modules.id(moduleId);
  if (!courseModule) throw ApiError.notFound('Module not found');
  courseModule.videos.push(payload);
  await course.save(); // triggers totalVideoCount recalculation via pre-save hook
  return course;
};

exports.markVideoWatched = async (studentId, courseId, videoId, batchId) => {
  const course = await Course.findById(courseId);
  if (!course || course.status !== 'published') throw ApiError.notFound('Course not found');
  const enrollmentFilter = { courseId, studentIds: studentId };
  if (batchId) enrollmentFilter._id = batchId;
  const enrolledBatch = await Batch.findOne(enrollmentFilter);
  if (!enrolledBatch) throw ApiError.forbidden('You must be enrolled in this course to track progress');
  const videoExists = course.modules.some((m) => m.videos.some((v) => v._id.toString() === videoId));
  if (!videoExists) throw ApiError.notFound('Video not found in this course');

  return progressTracker.markVideoWatched(studentId, courseId, videoId, enrolledBatch._id);
};

exports.enrollBatchInCourse = async (courseId, batchId) => {
  const [course, batch] = await Promise.all([Course.findById(courseId), Batch.findById(batchId)]);
  if (!course) throw ApiError.notFound('Course not found');
  if (!batch) throw ApiError.notFound('Batch not found');
  if (batch.trainerId?.toString() !== course.trainerId.toString() || batch.courseId.toString() !== courseId) {
    throw ApiError.notFound('Batch not found for this course');
  }

  if (!course.batchIds.some((id) => id.toString() === batchId)) {
    course.batchIds.push(batchId);
    await course.save();
  }
  return course;
};