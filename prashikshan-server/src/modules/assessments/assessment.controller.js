const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const assessmentService = require('./assessment.service');

exports.createAssessment = catchAsync(async (req, res) => {
  const assessment = await assessmentService.createAssessment(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Assessment created', data: assessment });
});

exports.listForCourse = catchAsync(async (req, res) => {
  const assessments = await assessmentService.listForCourse(req.params.courseId);
  sendSuccess(res, { message: 'Assessments list', data: assessments });
});

exports.getForAttempt = catchAsync(async (req, res) => {
  const assessment = await assessmentService.getAssessmentForAttempt(req.params.assessmentId);
  sendSuccess(res, { message: 'Assessment ready', data: assessment });
});

exports.submit = catchAsync(async (req, res) => {
  const submission = await assessmentService.submitAssessment(
    req.params.assessmentId,
    req.user.studentProfileId,
    req.body.answers,
    req.body.courseId,
    req.body.batchId
  );
  sendSuccess(res, { statusCode: 201, message: 'Assessment submitted', data: submission });
});

exports.listSubmissions = catchAsync(async (req, res) => {
  const submissions = await assessmentService.getSubmissionsForAssessment(req.params.assessmentId);
  sendSuccess(res, { message: 'Submissions list', data: submissions });
});

exports.myAttempts = catchAsync(async (req, res) => {
  const attempts = await assessmentService.getStudentAttempts(req.params.assessmentId, req.user.studentProfileId);
  sendSuccess(res, { message: 'Your attempts', data: attempts });
});