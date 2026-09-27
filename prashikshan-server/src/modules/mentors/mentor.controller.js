const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const mentorService = require('./mentor.service');

exports.getDashboardSummary = catchAsync(async (req, res) => {
  const summary = await mentorService.getDashboardSummary(req.user._id.toString());
  sendSuccess(res, { data: summary });
});

exports.getMyMentees = catchAsync(async (req, res) => {
  const mentees = await mentorService.getMyMentees(req.user._id.toString());
  sendSuccess(res, { data: mentees });
});

exports.assignMentee = catchAsync(async (req, res) => {
  const assignment = await mentorService.assignMentee(req.user._id.toString(), req.body.menteeId, req.user._id.toString());
  sendSuccess(res, { statusCode: 201, message: 'Mentee assigned', data: assignment });
});

exports.endMenteeAssignment = catchAsync(async (req, res) => {
  const assignment = await mentorService.endMenteeAssignment(req.user._id.toString(), req.params.assignmentId);
  sendSuccess(res, { message: 'Assignment ended', data: assignment });
});

exports.getMySessions = catchAsync(async (req, res) => {
  const sessions = await mentorService.getMySessions(req.user._id.toString(), req.query);
  sendSuccess(res, { data: sessions });
});

exports.scheduleSession = catchAsync(async (req, res) => {
  const session = await mentorService.scheduleSession(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Session scheduled', data: session });
});

exports.completeSession = catchAsync(async (req, res) => {
  const session = await mentorService.completeSession(req.user._id.toString(), req.params.sessionId, req.body);
  sendSuccess(res, { message: 'Session completed', data: session });
});

exports.cancelSession = catchAsync(async (req, res) => {
  const session = await mentorService.cancelSession(req.user._id.toString(), req.params.sessionId);
  sendSuccess(res, { message: 'Session cancelled', data: session });
});

exports.getMyProjects = catchAsync(async (req, res) => {
  const projects = await mentorService.getMyProjects(req.user._id.toString());
  sendSuccess(res, { data: projects });
});

exports.reviewProject = catchAsync(async (req, res) => {
  const review = await mentorService.reviewProject(req.user._id.toString(), req.params.projectId, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Review submitted', data: review });
});

exports.getProjectReviews = catchAsync(async (req, res) => {
  const reviews = await mentorService.getProjectReviews(req.params.projectId);
  sendSuccess(res, { data: reviews });
});

exports.giveFeedback = catchAsync(async (req, res) => {
  const feedback = await mentorService.giveFeedback(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Feedback sent', data: feedback });
});

exports.getMyGivenFeedback = catchAsync(async (req, res) => {
  const feedback = await mentorService.getMyGivenFeedback(req.user._id.toString(), req.query);
  sendSuccess(res, { data: feedback });
});

exports.scheduleWebinar = catchAsync(async (req, res) => {
  const webinar = await mentorService.scheduleWebinar(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Webinar scheduled', data: webinar });
});

exports.getMyWebinars = catchAsync(async (req, res) => {
  const webinars = await mentorService.getMyWebinars(req.user._id.toString());
  sendSuccess(res, { data: webinars });
});