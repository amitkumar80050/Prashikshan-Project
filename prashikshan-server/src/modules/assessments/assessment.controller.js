const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const assessmentService = require('./assessment.service');
const { getStudentProfileId } = require('../../utils/studentProfile');

exports.createAssessment = catchAsync(async (req, res) => {
  const assessment = await assessmentService.createAssessment(req.body, req.user.id);
  sendSuccess(res, { statusCode: 201, message: 'Assessment created', data: assessment });
});

exports.listForCourse = catchAsync(async (req, res) => {
  const assessments = await assessmentService.listForCourse(req.params.courseId, req.user);
  sendSuccess(res, { message: 'Assessments list', data: assessments });
});

exports.getForAttempt = catchAsync(async (req, res) => {
  const studentId = await getStudentProfileId(req.user._id);
  const assessment = await assessmentService.getAssessmentForAttempt(req.params.assessmentId, studentId);
  sendSuccess(res, { message: 'Assessment ready', data: assessment });
});

exports.submit = catchAsync(async (req, res) => {
  const studentId = await getStudentProfileId(req.user._id);
  const submission = await assessmentService.submitAssessment(
    req.params.assessmentId,
    studentId,
    req.body.answers
  );
  sendSuccess(res, { statusCode: 201, message: 'Assessment submitted', data: submission });
});

exports.listSubmissions = catchAsync(async (req, res) => {
  const submissions = await assessmentService.getSubmissionsForAssessment(req.params.assessmentId, req.user);
  sendSuccess(res, { message: 'Submissions list', data: submissions });
});

exports.myAttempts = catchAsync(async (req, res) => {
  const studentId = await getStudentProfileId(req.user._id);
  const attempts = await assessmentService.getStudentAttempts(req.params.assessmentId, studentId);
  sendSuccess(res, { message: 'Your attempts', data: attempts });
});