const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const internshipService = require('./internship.service');
const applicationService = require('./application.service');

// --- Postings ---
exports.create = catchAsync(async (req, res) => {
  const internship = await internshipService.createInternship(req.user.company, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Internship draft created', data: internship });
});

exports.update = catchAsync(async (req, res) => {
  const internship = await internshipService.updateInternship(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Internship updated', data: internship });
});

exports.publish = catchAsync(async (req, res) => {
  const internship = await internshipService.publish(req.params.id, req.user);
  sendSuccess(res, { message: 'Internship published', data: internship });
});

exports.close = catchAsync(async (req, res) => {
  const internship = await internshipService.close(req.params.id, req.user);
  sendSuccess(res, { message: 'Internship closed', data: internship });
});

exports.getById = catchAsync(async (req, res) => {
  const internship = await internshipService.getById(req.params.id);
  sendSuccess(res, { data: internship });
});

exports.list = catchAsync(async (req, res) => {
  const result = await internshipService.listInternships(req.query);
  sendSuccess(res, { message: 'Internships retrieved', data: result.internships, meta: result.pagination });
});

exports.remove = catchAsync(async (req, res) => {
  await internshipService.deletePosting(req.params.id, req.user);
  sendSuccess(res, { message: 'Internship deleted' });
});

exports.getAnalytics = catchAsync(async (req, res) => {
  const analytics = await applicationService.getInternshipAnalytics(req.user.company);
  sendSuccess(res, { data: analytics });
});

// --- Applications ---
exports.apply = catchAsync(async (req, res) => {
  const application = await applicationService.apply(req.params.id, req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Application submitted', data: application });
});

exports.withdraw = catchAsync(async (req, res) => {
  const application = await applicationService.withdraw(req.params.applicationId, req.user._id);
  sendSuccess(res, { message: 'Application withdrawn', data: application });
});

exports.listMyApplications = catchAsync(async (req, res) => {
  const applications = await applicationService.listMyApplications(req.user._id);
  sendSuccess(res, { data: applications });
});

exports.listApplicationsForPosting = catchAsync(async (req, res) => {
  const applications = await applicationService.listApplicationsForPosting(req.params.id, req.query, req.user);
  sendSuccess(res, { data: applications });
});

exports.updateApplicationStatus = catchAsync(async (req, res) => {
  const application = await applicationService.updateStatus(req.params.applicationId, req.body.status, req.user, req.body.note);
  sendSuccess(res, { message: 'Application status updated', data: application });
});

exports.assignMentor = catchAsync(async (req, res) => {
  const application = await applicationService.assignMentor(req.params.applicationId, req.body, req.user);
  sendSuccess(res, { message: 'Mentor assigned', data: application });
});

// --- Daily logs ---
exports.submitDailyLog = catchAsync(async (req, res) => {
  const log = await applicationService.submitDailyLog(req.params.applicationId, req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Log submitted', data: log });
});

exports.listDailyLogs = catchAsync(async (req, res) => {
  const logs = await applicationService.listDailyLogs(req.params.applicationId, req.user);
  sendSuccess(res, { data: logs });
});

exports.reviewDailyLog = catchAsync(async (req, res) => {
  const log = await applicationService.reviewDailyLog(req.params.logId, req.body, req.user);
  sendSuccess(res, { message: 'Log reviewed', data: log });
});

// --- Weekly reports ---
exports.submitWeeklyReport = catchAsync(async (req, res) => {
  const report = await applicationService.submitWeeklyReport(req.params.applicationId, req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Report submitted', data: report });
});

exports.listWeeklyReports = catchAsync(async (req, res) => {
  const reports = await applicationService.listWeeklyReports(req.params.applicationId);
  sendSuccess(res, { data: reports });
});

exports.reviewWeeklyReport = catchAsync(async (req, res) => {
  const report = await applicationService.reviewWeeklyReport(req.params.reportId, req.body, req.user);
  sendSuccess(res, { message: 'Report reviewed', data: report });
});

// --- Attendance ---
exports.markAttendance = catchAsync(async (req, res) => {
  const result = await applicationService.markAttendance(req.params.applicationId, req.body.entries, req.user);
  sendSuccess(res, { message: 'Attendance recorded', data: result });
});

exports.getAttendanceSummary = catchAsync(async (req, res) => {
  const summary = await applicationService.getAttendanceSummary(req.params.applicationId);
  sendSuccess(res, { data: summary });
});

// --- Completion ---
exports.submitCompanyFeedback = catchAsync(async (req, res) => {
  const application = await applicationService.submitCompanyFeedback(req.params.applicationId, req.body, req.user);
  sendSuccess(res, { message: 'Feedback submitted', data: application });
});

exports.completeInternship = catchAsync(async (req, res) => {
  const result = await applicationService.completeInternship(req.params.applicationId, req.user);
  sendSuccess(res, { message: 'Internship marked complete. Certificate issued.', data: result });
});

// --- Offer letter ---
exports.issueOffer = catchAsync(async (req, res) => {
  const offer = await applicationService.issueOffer(req.params.applicationId, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Offer issued', data: offer });
});

exports.respondToOffer = catchAsync(async (req, res) => {
  const result = await applicationService.respondToOffer(req.params.applicationId, req.user._id, req.body);
  sendSuccess(res, { message: 'Offer response recorded', data: result });
});

exports.getOffer = catchAsync(async (req, res) => {
  const offer = await applicationService.getOffer(req.params.applicationId, req.user);
  sendSuccess(res, { data: offer });
});

// --- Evaluation ---
exports.submitMentorEvaluation = catchAsync(async (req, res) => {
  const application = await applicationService.submitMentorEvaluation(req.params.applicationId, req.body, req.user);
  sendSuccess(res, { message: 'Evaluation submitted', data: application });
});

exports.getEvaluation = catchAsync(async (req, res) => {
  const evaluation = await applicationService.getEvaluation(req.params.applicationId);
  sendSuccess(res, { data: evaluation });
});

// --- Timeline ---
exports.getTimeline = catchAsync(async (req, res) => {
  const timeline = await applicationService.getTimeline(req.params.applicationId);
  sendSuccess(res, { data: timeline });
});

// --- Tracking Tasks ---
exports.listTasks = catchAsync(async (req, res) => {
  const tasks = await applicationService.listTasks(req.params.applicationId);
  sendSuccess(res, { data: tasks });
});

exports.addTask = catchAsync(async (req, res) => {
  const tasks = await applicationService.addTask(req.params.applicationId, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Task added', data: tasks });
});

exports.updateTask = catchAsync(async (req, res) => {
  const tasks = await applicationService.updateTask(req.params.applicationId, req.params.taskId, req.body);
  sendSuccess(res, { message: 'Task updated', data: tasks });
});
