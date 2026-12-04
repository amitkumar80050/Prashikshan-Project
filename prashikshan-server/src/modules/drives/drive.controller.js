const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const driveService = require('./drive.service');

exports.list = catchAsync(async (req, res) => {
  const drives = await driveService.listDrives(req.query, req.user);
  sendSuccess(res, { message: 'Placement drives retrieved', data: drives });
});

exports.create = catchAsync(async (req, res) => {
  const drive = await driveService.createDrive(req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Placement drive created', data: drive });
});

exports.getById = catchAsync(async (req, res) => {
  const drive = await driveService.getDriveById(req.params.id, req.user);
  sendSuccess(res, { data: drive });
});

exports.update = catchAsync(async (req, res) => {
  const drive = await driveService.updateDrive(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Placement drive updated', data: drive });
});

exports.attachCompany = catchAsync(async (req, res) => {
  const drive = await driveService.attachCompany(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Company registered for placement drive', data: drive });
});

exports.evaluateEligibility = catchAsync(async (req, res) => {
  const result = await driveService.evaluateEligibility(req.params.id, req.body?.eligibilityRules, req.user);
  sendSuccess(res, { message: 'Eligibility evaluated', data: result });
});

exports.overrideEligibility = catchAsync(async (req, res) => {
  const entry = await driveService.overrideEligibility(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Eligibility override recorded', data: entry });
});

exports.listApplications = catchAsync(async (req, res) => {
  const apps = await driveService.listApplications(req.params.id, req.query, req.user);
  sendSuccess(res, { data: apps });
});

exports.enrollApplication = catchAsync(async (req, res) => {
  const app = await driveService.enrollApplication(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Enrolled in placement drive', data: app });
});

exports.updateApplicationsStage = catchAsync(async (req, res) => {
  const updated = await driveService.updateApplicationsStage(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Applications updated', data: updated });
});

exports.shortlistApplications = catchAsync(async (req, res) => {
  const updated = await driveService.updateApplicationsStage(
    req.params.id,
    { ...req.body, stage: req.body.stage || 'shortlisted' },
    req.user
  );
  sendSuccess(res, { message: 'Candidates shortlisted', data: updated });
});

exports.listInterviews = catchAsync(async (req, res) => {
  const interviews = await driveService.listInterviews(req.params.id, req.user);
  sendSuccess(res, { data: interviews });
});

exports.scheduleInterview = catchAsync(async (req, res) => {
  const interview = await driveService.scheduleInterview(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Interview slot scheduled', data: interview });
});

exports.listOffers = catchAsync(async (req, res) => {
  const offers = await driveService.listOffers(req.params.id, req.user);
  sendSuccess(res, { data: offers });
});

exports.releaseOffer = catchAsync(async (req, res) => {
  const offer = await driveService.releaseOffer(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Placement offer released', data: offer });
});

exports.respondOffer = catchAsync(async (req, res) => {
  const offer = await driveService.respondOffer(req.params.id, req.params.offerId, req.body, req.user);
  sendSuccess(res, { message: 'Offer status updated', data: offer });
});

exports.getStats = catchAsync(async (req, res) => {
  const stats = await driveService.getDriveStats(req.params.id, req.user);
  sendSuccess(res, { data: stats });
});

exports.getReports = catchAsync(async (req, res) => {
  const report = await driveService.getPlacementReports(req.query, req.user);
  sendSuccess(res, { data: report });
});
