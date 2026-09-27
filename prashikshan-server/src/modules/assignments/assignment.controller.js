const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const assignmentService = require('./assignment.service');

exports.createAssignment = catchAsync(async (req, res) => {
  const assignment = await assignmentService.createAssignment(req.body, req.user.id);
  sendSuccess(res, { statusCode: 201, message: 'Assignment created', data: assignment });
});

exports.listForCourse = catchAsync(async (req, res) => {
  const assignments = await assignmentService.listForCourse(req.params.courseId);
  sendSuccess(res, { message: 'Assignments list', data: assignments });
});

exports.submit = catchAsync(async (req, res) => {
  const submission = await assignmentService.submitAssignment(
    req.params.assignmentId,
    req.user.studentProfileId,
    req.body.fileUrl,
    req.body.courseId,
    req.body.batchId
  );
  sendSuccess(res, { statusCode: 201, message: 'Assignment submitted', data: submission });
});

exports.grade = catchAsync(async (req, res) => {
  const submission = await assignmentService.gradeSubmission(
    req.params.submissionId,
    req.body.marksAwarded,
    req.body.feedback,
    req.user.id
  );
  sendSuccess(res, { message: 'Submission graded', data: submission });
});

exports.listSubmissions = catchAsync(async (req, res) => {
  const submissions = await assignmentService.listSubmissionsForAssignment(req.params.assignmentId);
  sendSuccess(res, { message: 'Submissions list', data: submissions });
});

exports.mySubmission = catchAsync(async (req, res) => {
  const submission = await assignmentService.getMySubmission(req.params.assignmentId, req.user.studentProfileId);
  sendSuccess(res, { message: 'Your submission', data: submission });
});