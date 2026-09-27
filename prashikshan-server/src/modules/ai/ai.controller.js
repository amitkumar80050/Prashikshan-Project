const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const aiService = require('./ai.service');

exports.analyzeResume = catchAsync(async (req, res) => {
  const result = await aiService.analyzeResume(req.user.studentProfileId, req.body.targetRole);
  sendSuccess(res, { message: 'Resume analysis complete', data: result });
});

exports.skillGap = catchAsync(async (req, res) => {
  const result = await aiService.skillGapAnalysis(req.user.studentProfileId, req.body.targetType, req.body.targetId);
  sendSuccess(res, { message: 'Skill gap analysis complete', data: result });
});

exports.careerGuidance = catchAsync(async (req, res) => {
  const result = await aiService.careerGuidance(
    req.user.studentProfileId,
    req.body.interests,
    req.body.preferredIndustries
  );
  sendSuccess(res, { message: 'Career guidance generated', data: result });
});

exports.startInterview = catchAsync(async (req, res) => {
  const session = await aiService.startInterview(req.user.studentProfileId, req.body.targetRole, req.body.difficulty);
  sendSuccess(res, { statusCode: 201, message: 'Interview session started', data: session });
});

exports.answerInterview = catchAsync(async (req, res) => {
  const session = await aiService.answerInterview(req.params.sessionId, req.user.studentProfileId, req.body.answer);
  sendSuccess(res, { message: 'Answer recorded', data: session });
});

exports.getInterview = catchAsync(async (req, res) => {
  const session = await aiService.getInterviewSession(req.params.sessionId, req.user.studentProfileId);
  sendSuccess(res, { message: 'Interview session', data: session });
});

exports.recommendInternships = catchAsync(async (req, res) => {
  const result = await aiService.recommendInternships(req.user.studentProfileId, Number(req.query.limit) || 5);
  sendSuccess(res, { message: 'Internship recommendations', data: result });
});

exports.recommendJobs = catchAsync(async (req, res) => {
  const result = await aiService.recommendJobs(req.user.studentProfileId, Number(req.query.limit) || 5);
  sendSuccess(res, { message: 'Job recommendations', data: result });
});

exports.recommendMentors = catchAsync(async (req, res) => {
  const result = await aiService.recommendMentors(req.user.studentProfileId, Number(req.query.limit) || 5);
  sendSuccess(res, { message: 'Mentor recommendations', data: result });
});

exports.recommendProjects = catchAsync(async (req, res) => {
  const result = await aiService.recommendProjects(req.user.studentProfileId, Number(req.query.limit) || 5);
  sendSuccess(res, { message: 'Project recommendations', data: result });
});

exports.chat = catchAsync(async (req, res) => {
  const result = await aiService.chat(req.user.id, req.body.message);
  sendSuccess(res, { message: 'Chatbot reply', data: result });
});

exports.chatHistory = catchAsync(async (req, res) => {
  const history = await aiService.getChatHistory(req.user.id);
  sendSuccess(res, { message: 'Chat history', data: history });
});