const Assignment = require('../../models/Assignment');
const AssignmentSubmission = require('../../models/AssignmentSubmission');
const Batch = require('../../models/Batch');
const Course = require('../../models/Course');
const Student = require('../../models/Student');
const ApiError = require('../../shared/ApiError');
const progressTracker = require('../../utils/progressTracker');

exports.createAssignment = async (payload, createdBy) => {
  const course = await Course.findOne({ _id: payload.courseId, trainerId: createdBy });
  if (!course) throw ApiError.notFound('Course not found');
  if (payload.batchId) {
    const batch = await Batch.findOne({ _id: payload.batchId, courseId: course._id, trainerId: createdBy });
    if (!batch) throw ApiError.notFound('Batch not found for this course');
  }
  return Assignment.create({ ...payload, createdBy });
};

exports.listForCourse = async (courseId, user) => {
  const courseFilter = user.role === 'trainer'
    ? { _id: courseId, trainerId: user.id }
    : { _id: courseId, status: 'published' };
  const course = await Course.findOne(courseFilter);
  if (!course) throw ApiError.notFound('Course not found');
  const filter = { courseId };
  if (user.role !== 'trainer') filter.status = 'published';
  if (user.role === 'student') {
    const student = await Student.findOne({ user: user._id }).select('_id');
    if (!student || !(await Batch.exists({ courseId, studentIds: student._id }))) {
      throw ApiError.notFound('Course not found');
    }
  }
  return Assignment.find(filter).sort('dueDate');
};

exports.submitAssignment = async (assignmentId, studentId, fileUrl) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw ApiError.notFound('Assignment not found');
  if (assignment.status !== 'published') throw ApiError.badRequest('This assignment is not open for submissions');
  const enrollmentFilter = { courseId: assignment.courseId, studentIds: studentId };
  if (assignment.batchId) enrollmentFilter._id = assignment.batchId;
  const enrolledBatch = await Batch.findOne(enrollmentFilter);
  if (!enrolledBatch) throw ApiError.forbidden('You must be enrolled in this course to submit');

  const existing = await AssignmentSubmission.findOne({ assignmentId, studentId });
  if (existing) throw ApiError.conflict('You have already submitted this assignment');

  const isLate = assignment.dueDate < new Date();

  const submission = await AssignmentSubmission.create({ assignmentId, studentId, fileUrl, isLate });

  await progressTracker.recordAssignmentSubmission(
    studentId,
    assignment.courseId,
    assignmentId,
    enrolledBatch._id
  );

  return submission;
};

exports.gradeSubmission = async (submissionId, marksAwarded, feedback, gradedBy, user) => {
  const submission = await AssignmentSubmission.findById(submissionId);
  if (!submission) throw ApiError.notFound('Submission not found');
  const assignment = await Assignment.findById(submission.assignmentId);
  if (!assignment || !(await Course.exists({ _id: assignment.courseId, trainerId: user.id }))) {
    throw ApiError.notFound('Submission not found');
  }
  if (marksAwarded > assignment.maxMarks) throw ApiError.badRequest('Marks cannot exceed the assignment maximum');
  submission.marksAwarded = marksAwarded;
  submission.feedback = feedback;
  submission.status = 'graded';
  submission.gradedBy = gradedBy;
  submission.gradedAt = new Date();
  await submission.save();
  return submission;
};

exports.listSubmissionsForAssignment = async (assignmentId, user) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment || !(await Course.exists({ _id: assignment.courseId, trainerId: user.id }))) {
    throw ApiError.notFound('Assignment not found');
  }
  return AssignmentSubmission.find({ assignmentId })
    .populate({ path: 'studentId', select: 'user enrollmentNumber', populate: { path: 'user', select: 'firstName lastName' } })
    .lean();
};

exports.getMySubmission = (assignmentId, studentId) => AssignmentSubmission.findOne({ assignmentId, studentId });