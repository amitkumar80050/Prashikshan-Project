const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const aiService = require('./ai.service');
const jobService = require('../jobs/job.service');

exports.analyzeResume = catchAsync(async (req, res) => {
  const studentId = await aiService.resolveStudentId(req.user);
  const result = await aiService.analyzeResume(studentId, req.body.targetRole, {
    resumeId: req.body.resumeId,
    jobDescription: req.body.jobDescription,
    file: req.file,
  });
  sendSuccess(res, { message: 'Resume analysis complete', data: result });
});

exports.getResumeHistory = catchAsync(async (req, res) => {
  const studentId = await aiService.resolveStudentId(req.user);
  const history = await aiService.getResumeAnalysisHistory(studentId);
  sendSuccess(res, { data: history });
});

exports.deleteResumeHistory = catchAsync(async (req, res) => {
  const studentId = await aiService.resolveStudentId(req.user);
  await aiService.deleteResumeAnalysis(studentId, req.params.id);
  sendSuccess(res, { message: 'Analysis deleted' });
});

exports.skillGap = catchAsync(async (req, res) => {
  const studentId = await aiService.resolveStudentId(req.user);
  const result = await aiService.skillGapAnalysis(
    studentId,
    req.body.targetType,
    req.body.targetId,
    req.body.targetRole
  );
  sendSuccess(res, { message: 'Skill gap analysis complete', data: result });
});

exports.getSkillGapRoadmap = catchAsync(async (req, res) => {
  const studentId = await aiService.resolveStudentId(req.user);
  const latest = await aiService.getLatestSkillGapRoadmap(studentId);
  sendSuccess(res, { data: latest });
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
  const result = await aiService.chat(req.user.id, req.body.message, req.body.context);
  sendSuccess(res, { message: 'Chatbot reply', data: result });
});

exports.chatFeedback = catchAsync(async (req, res) => {
  sendSuccess(res, { message: 'Feedback recorded', data: { recorded: true } });
});

exports.chatHistory = catchAsync(async (req, res) => {
  const history = await aiService.getChatHistory(req.user.id);
  sendSuccess(res, { message: 'Chat history', data: history });
});

exports.matchCandidates = catchAsync(async (req, res) => {
  const matches = await jobService.matchApplicationsForJob(
    req.body.jobId,
    req.body.applicationIds || [],
    req.tenantFilter
  );
  sendSuccess(res, { message: 'Evidence-based candidate matches', data: matches });
});

exports.explainCandidateMatch = catchAsync(async (req, res) => {
  const explanation = await jobService.explainCandidateMatch(
    req.body.jobId,
    req.body.applicationId,
    req.tenantFilter
  );
  sendSuccess(res, { message: 'Candidate match explanation generated', data: explanation });
});

exports.matchInternshipFit = catchAsync(async (req, res) => {
  const studentId = await aiService.resolveStudentId(req.user);
  const result = await aiService.matchInternshipFit(studentId, req.body.internshipId);
  sendSuccess(res, { message: 'Internship fit computed', data: result });
});

exports.summarizeWeeklyLogs = catchAsync(async (req, res) => {
  const result = await aiService.summarizeWeeklyLogs(req.body.logs || [], req.body.weekNumber);
  sendSuccess(res, { message: 'Weekly summary drafted', data: result });
});

exports.collegeCohortInsights = catchAsync(async (req, res) => {
  const result = await aiService.getCollegeCohortInsights(req.params.id);
  sendSuccess(res, { message: 'Cohort insights generated', data: result });
});

exports.collegeReportSummary = catchAsync(async (req, res) => {
  const result = await aiService.getCollegeReportSummary(req.params.id, req.body);
  sendSuccess(res, { message: 'Executive summary generated', data: result });
});

exports.placementDriveInsights = catchAsync(async (req, res) => {
  const result = await aiService.getPlacementDriveInsights(req.body.driveId);
  sendSuccess(res, { message: 'Drive insights generated', data: result });
});

exports.structureJobRequirements = catchAsync(async (req, res) => {
  const result = await aiService.structureJobRequirements(req.body || {});
  sendSuccess(res, { message: 'Job requirements structured', data: result });
});

exports.matchMentors = catchAsync(async (req, res) => {
  const result = await aiService.matchMentorsForStudent(req.body || {});
  sendSuccess(res, { message: 'Mentor recommendations generated', data: result });
});

exports.summarizeMentorSession = catchAsync(async (req, res) => {
  const result = await aiService.summarizeMentorSession(req.body || {});
  sendSuccess(res, { message: 'Session summary generated', data: result });
});

exports.trainingAssist = catchAsync(async (req, res) => {
  const result = await aiService.trainingAssist(req.body || {});
  sendSuccess(res, { message: 'Training assist generated', data: result });
});