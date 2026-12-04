const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const assignmentService = require('./assignment.service');
const { getStudentProfileId } = require('../../utils/studentProfile');

exports.createAssignment = catchAsync(async (req, res) => {
  const assignment = await assignmentService.createAssignment(req.body, req.user.id);
  sendSuccess(res, { statusCode: 201, message: 'Assignment created', data: assignment });
});

exports.listForCourse = catchAsync(async (req, res) => {
  const assignments = await assignmentService.listForCourse(req.params.courseId, req.user);
  sendSuccess(res, { message: 'Assignments list', data: assignments });
});

exports.submit = catchAsync(async (req, res) => {
  const studentId = await getStudentProfileId(req.user._id);
  const submission = await assignmentService.submitAssignment(
    req.params.assignmentId,
    studentId,
    req.body.fileUrl
  );
  sendSuccess(res, { statusCode: 201, message: 'Assignment submitted', data: submission });
});

exports.grade = catchAsync(async (req, res) => {
  const submission = await assignmentService.gradeSubmission(
    req.params.submissionId,
    req.body.marksAwarded,
    req.body.feedback,
    req.user.id,
    req.user
  );
  sendSuccess(res, { message: 'Submission graded', data: submission });
});

exports.listSubmissions = catchAsync(async (req, res) => {
  const submissions = await assignmentService.listSubmissionsForAssignment(req.params.assignmentId, req.user);
  sendSuccess(res, { message: 'Submissions list', data: submissions });
});

exports.mySubmission = catchAsync(async (req, res) => {
  const studentId = await getStudentProfileId(req.user._id);
  const submission = await assignmentService.getMySubmission(req.params.assignmentId, studentId);
  sendSuccess(res, { message: 'Your submission', data: submission });
});