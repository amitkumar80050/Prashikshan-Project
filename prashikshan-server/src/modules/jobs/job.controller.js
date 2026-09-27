const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const ApiError = require('../../shared/ApiError');
const jobService = require('./job.service');
const Student = require('../../models/Student');

exports.createJob = catchAsync(async (req, res) => {
  const job = await jobService.createJob({
    ...req.body,
    company: req.user.company,
    postedBy: req.user.id,
  });
  sendSuccess(res, { statusCode: 201, message: 'Job created', data: job });
});

exports.updateJob = catchAsync(async (req, res) => {
  const job = await jobService.updateJob(req.params.jobId, req.tenantFilter, req.body);
  sendSuccess(res, { message: 'Job updated', data: job });
});

exports.deleteJob = catchAsync(async (req, res) => {
  await jobService.deleteJob(req.params.jobId, req.tenantFilter, req.user.id);
  sendSuccess(res, { message: 'Job deleted' });
});

exports.getJob = catchAsync(async (req, res) => {
  const job = await jobService.getJobById(req.params.jobId);
  sendSuccess(res, { message: 'Job details', data: job });
});

exports.listJobs = catchAsync(async (req, res) => {
  // Candidates only see open postings; HR/recruiter/placement officer see their tenant's full list.
  const extraFilter = req.user?.role === 'student' ? { status: 'open' } : req.tenantFilter;
  const { items, meta } = await jobService.listJobs(req.query, extraFilter);
  sendSuccess(res, { message: 'Jobs list', data: items, meta });
});

exports.applyToJob = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw ApiError.badRequest('Complete your student profile before applying');
  }

  const application = await jobService.applyToJob(req.params.jobId, student._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Application submitted', data: application });
});

exports.listApplications = catchAsync(async (req, res) => {
  const { items, meta } = await jobService.listApplicationsForJob(req.params.jobId, req.query);
  sendSuccess(res, { message: 'Applications list', data: items, meta });
});

exports.updateApplicationStatus = catchAsync(async (req, res) => {
  const application = await jobService.updateApplicationStatus(
    req.params.applicationId,
    req.body.status,
    req.user.id,
    req.body.note
  );
  sendSuccess(res, { message: 'Application status updated', data: application });
});

exports.rankApplications = catchAsync(async (req, res) => {
  const ranked = await jobService.rankApplicationsForJob(req.params.jobId);
  sendSuccess(res, { message: 'Candidates ranked', data: ranked });
});

exports.issueOffer = catchAsync(async (req, res) => {
  const application = await jobService.issueOffer(req.params.applicationId, req.body, req.user.id);
  sendSuccess(res, { message: 'Offer issued', data: application });
});

exports.respondToOffer = catchAsync(async (req, res) => {
  const application = await jobService.respondToOffer(req.params.applicationId, req.user.id, req.body.response);
  sendSuccess(res, { message: 'Offer response recorded', data: application });
});

exports.placementStats = catchAsync(async (req, res) => {
  const stats = await jobService.getPlacementStats(req.tenantFilter);
  sendSuccess(res, { message: 'Placement statistics', data: stats });
});

exports.myApplications = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw ApiError.badRequest('Complete your student profile to view applications');
  }
  const applications = await jobService.getMyApplications(student._id);
  sendSuccess(res, { message: 'Your applications', data: applications });
});
