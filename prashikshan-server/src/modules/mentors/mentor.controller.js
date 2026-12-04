const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const mentorService = require('./mentor.service');

exports.listMarketplace = catchAsync(async (req, res) => sendSuccess(res, { data: await mentorService.listMarketplace(req.query, req.user) }));
exports.getMyProfile = catchAsync(async (req, res) => sendSuccess(res, { data: await mentorService.getMyProfile(req.user.id) }));
exports.saveMyProfile = catchAsync(async (req, res) => sendSuccess(res, { message: 'Mentor profile saved', data: await mentorService.saveMyProfile(req.user.id, req.body) }));
exports.getRequests = catchAsync(async (req, res) => sendSuccess(res, { data: await mentorService.getRequests(req.user.id, req.user.role) }));
exports.requestMentor = catchAsync(async (req, res) => sendSuccess(res, { statusCode: 201, message: 'Mentorship request sent', data: await mentorService.requestMentor(req.user.id, req.params.mentorId, req.body) }));
exports.respondToRequest = catchAsync(async (req, res) => sendSuccess(res, { message: `Request ${req.body.status}`, data: await mentorService.respondToRequest(req.user.id, req.params.requestId, req.body.status) }));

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
  const sessions = await mentorService.getMySessions(req.user._id.toString(), req.query, req.user.role);
  sendSuccess(res, { data: sessions });
});
exports.rateSession = catchAsync(async (req, res) => sendSuccess(res, { message: 'Session feedback saved', data: await mentorService.rateSession(req.user.id, req.params.sessionId, req.body) }));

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

exports.getMentor = catchAsync(async (req, res) => {
  const mentor = await mentorService.getMentorById(req.params.mentorId);
  sendSuccess(res, { data: mentor });
});

exports.bookSession = catchAsync(async (req, res) => {
  const session = await mentorService.bookSession(req.user.id || req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Mentorship session booked', data: session });
});

exports.createMentorReview = catchAsync(async (req, res) => {
  const review = await mentorService.createMentorReview(
    req.user.id || req.user._id.toString(),
    req.params.mentorId,
    req.body
  );
  sendSuccess(res, { statusCode: 201, message: 'Review submitted successfully', data: review });
});

exports.getMentorReviews = catchAsync(async (req, res) => {
  const data = await mentorService.getMentorReviews(req.params.mentorId, req.query);
  sendSuccess(res, { data: data.reviews, meta: data.meta });
});

exports.checkReviewEligibility = catchAsync(async (req, res) => {
  const result = await mentorService.checkReviewEligibility(
    req.user.id || req.user._id.toString(),
    req.params.mentorId
  );
  sendSuccess(res, { data: result });
});

exports.moderateReview = catchAsync(async (req, res) => {
  const result = await mentorService.moderateReview(req.params.reviewId, req.body);
  sendSuccess(res, {
    message: `Review ${req.body.isApproved ? 'approved' : 'hidden'}`,
    data: result,
  });
});

exports.getAvailability = catchAsync(async (req, res) => {
  const data = await mentorService.getAvailability(req.params.id, req.query);
  sendSuccess(res, { data });
});

exports.updateAvailability = catchAsync(async (req, res) => {
  const mentor = await mentorService.updateAvailability(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'Availability updated', data: mentor });
});

exports.rescheduleSession = catchAsync(async (req, res) => {
  const session = await mentorService.rescheduleSession(req.user.id, req.params.sessionId, req.body);
  sendSuccess(res, { message: 'Session rescheduled', data: session });
});

exports.listAssignments = catchAsync(async (req, res) => {
  const tasks = await mentorService.listMentorshipTasks(req.user, req.query);
  sendSuccess(res, { data: tasks });
});

exports.createAssignment = catchAsync(async (req, res) => {
  const task = await mentorService.createMentorshipTask(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Assignment created', data: task });
});

exports.updateAssignment = catchAsync(async (req, res) => {
  const task = await mentorService.updateMentorshipTask(req.user, req.params.id, req.body);
  sendSuccess(res, { message: 'Assignment updated', data: task });
});

exports.getMenteeProgress = catchAsync(async (req, res) => {
  const progress = await mentorService.getMenteeProgress(req.user, req.params.menteeId);
  sendSuccess(res, { data: progress });
});


