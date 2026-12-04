const Batch = require('../../models/Batch');
const Course = require('../../models/Course');
const Student = require('../../models/Student');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.createBatch = async (trainerId, payload) => {
  const course = await Course.findOne({ _id: payload.courseId, trainerId });
  if (!course) throw ApiError.notFound('Course not found');
  if (payload.startDate && payload.endDate && new Date(payload.endDate) < new Date(payload.startDate)) {
    throw ApiError.badRequest('End date must be on or after the start date');
  }
  const batch = await Batch.create({ ...payload, trainerId });
  if (!course.batchIds.some((id) => id.toString() === batch._id.toString())) {
    course.batchIds.push(batch._id);
    await course.save();
  }
  return batch;
};

exports.listBatches = async (reqQuery, user) => {
  const extraFilter = user.role === 'trainer' ? { trainerId: user.id } : {};
  const { items, meta } = await buildQuery(Batch, { ...reqQuery, ...extraFilter });
  return { items, meta };
};

exports.getBatchById = async (batchId, user) => {
  const filter = user.role === 'trainer' ? { _id: batchId, trainerId: user.id } : { _id: batchId };
  const batch = await Batch.findOne(filter).populate({
    path: 'studentIds',
    select: 'user enrollmentNumber department',
    populate: { path: 'user', select: 'firstName lastName email' },
  }).populate('courseId', 'title category').lean();
  if (!batch) throw ApiError.notFound('Batch not found');
  return batch;
};

exports.listAvailableStudents = async (batchId, search, user) => {
  const filter = user.role === 'trainer' ? { _id: batchId, trainerId: user.id } : { _id: batchId };
  const batch = await Batch.findOne(filter).select('studentIds').lean();
  if (!batch) throw ApiError.notFound('Batch not found');

  const searchPattern = new RegExp(escapeRegex(search.trim()), 'i');
  const matchingUsers = await User.find({
    role: 'student',
    isActive: true,
    $or: [
      { firstName: searchPattern },
      { lastName: searchPattern },
      { email: searchPattern },
    ],
  }).select('_id').limit(50).lean();
  const userIds = matchingUsers.map((matchingUser) => matchingUser._id);

  const students = await Student.find({
    isActive: true,
    _id: { $nin: batch.studentIds },
    $or: [
      { user: { $in: userIds } },
      { enrollmentNumber: searchPattern },
    ],
  })
    .select('user enrollmentNumber department')
    .populate({ path: 'user', select: 'firstName lastName email', match: { role: 'student', isActive: true } })
    .sort({ enrollmentNumber: 1 })
    .limit(20)
    .lean();
  return students.filter((student) => student.user);
};

exports.addStudents = async (batchId, studentIds, user) => {
  const filter = user.role === 'trainer' ? { _id: batchId, trainerId: user.id } : { _id: batchId };
  const batch = await Batch.findOne(filter);
  if (!batch) throw ApiError.notFound('Batch not found');
  const uniqueStudentIds = [...new Set(studentIds.map(String))];
  if (uniqueStudentIds.length !== studentIds.length) {
    throw ApiError.badRequest('A student can only be enrolled once per batch');
  }
  const students = await Student.countDocuments({ _id: { $in: uniqueStudentIds }, isActive: true });
  if (students !== uniqueStudentIds.length) throw ApiError.badRequest('One or more students were not found');
  const updatedBatch = await Batch.findOneAndUpdate(
    { _id: batch._id, studentIds: { $nin: uniqueStudentIds } },
    { $addToSet: { studentIds: { $each: uniqueStudentIds } } },
    { new: true }
  );
  if (!updatedBatch) throw ApiError.conflict('One or more students are already enrolled in this batch');
  return updatedBatch;
};

exports.removeStudent = async (batchId, studentId, user) => {
  const filter = user.role === 'trainer' ? { _id: batchId, trainerId: user.id } : { _id: batchId };
  const batch = await Batch.findOne(filter);
  if (!batch) throw ApiError.notFound('Batch not found');
  batch.studentIds = batch.studentIds.filter((id) => id.toString() !== studentId);
  await batch.save();
  return batch;
};

exports.updateBatch = async (batchId, payload, user) => {
  const filter = user.role === 'trainer' ? { _id: batchId, trainerId: user.id } : { _id: batchId };
  const existing = await Batch.findOne(filter);
  if (!existing) throw ApiError.notFound('Batch not found');
  const startDate = payload.startDate || existing.startDate;
  const endDate = payload.endDate || existing.endDate;
  if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
    throw ApiError.badRequest('End date must be on or after the start date');
  }
  const allowed = ['name', 'startDate', 'endDate', 'status'];
  const updates = Object.fromEntries(Object.entries(payload).filter(([key]) => allowed.includes(key)));
  const batch = await Batch.findOneAndUpdate(filter, { $set: updates }, { new: true, runValidators: true });
  if (!batch) throw ApiError.notFound('Batch not found');
  return batch;
};