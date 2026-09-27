const Assignment = require('../../models/Assignment');
const AssignmentSubmission = require('../../models/AssignmentSubmission');
const ApiError = require('../../shared/ApiError');
const progressTracker = require('../../utils/progressTracker');

exports.createAssignment = (payload, createdBy) => Assignment.create({ ...payload, createdBy });

exports.listForCourse = (courseId) => Assignment.find({ courseId, status: { $ne: 'draft' } }).sort('dueDate');

exports.submitAssignment = async (assignmentId, studentId, fileUrl, courseId, batchId) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw ApiError.notFound('Assignment not found');

  const existing = await AssignmentSubmission.findOne({ assignmentId, studentId });
  if (existing) throw ApiError.conflict('You have already submitted this assignment');

  const isLate = assignment.dueDate < new Date();

  const submission = await AssignmentSubmission.create({ assignmentId, studentId, fileUrl, isLate });

  await progressTracker.recordAssignmentSubmission(
    studentId,
    courseId || assignment.courseId,
    assignmentId,
    batchId
  );

  return submission;
};

exports.gradeSubmission = async (submissionId, marksAwarded, feedback, gradedBy) => {
  const submission = await AssignmentSubmission.findByIdAndUpdate(
    submissionId,
    { marksAwarded, feedback, status: 'graded', gradedBy, gradedAt: new Date() },
    { new: true }
  );
  if (!submission) throw ApiError.notFound('Submission not found');
  return submission;
};

exports.listSubmissionsForAssignment = (assignmentId) =>
  AssignmentSubmission.find({ assignmentId }).populate('studentId', 'userId rollNumber');

exports.getMySubmission = (assignmentId, studentId) => AssignmentSubmission.findOne({ assignmentId, studentId });