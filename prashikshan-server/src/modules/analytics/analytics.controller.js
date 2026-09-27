const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const ApiError = require('../../shared/ApiError');
const analyticsService = require('./analytics.service');

exports.placementAnalytics = catchAsync(async (req, res) => {
  const data = await analyticsService.getPlacementAnalytics(req.tenantFilter, req.query);
  sendSuccess(res, { message: 'Placement analytics', data });
});

exports.internshipAnalytics = catchAsync(async (req, res) => {
  const data = await analyticsService.getInternshipAnalytics(req.tenantFilter, req.query);
  sendSuccess(res, { message: 'Internship analytics', data });
});

exports.studentPerformance = catchAsync(async (req, res) => {
  // Students see only their own; staff roles pass a studentId in params.
  const studentId = req.user.role === 'student' ? req.user.studentProfileId : req.params.studentId;
  const data = await analyticsService.getStudentPerformanceAnalytics(studentId);
  if (!data) throw ApiError.notFound('Student not found');
  sendSuccess(res, { message: 'Student performance analytics', data });
});

exports.companyAnalytics = catchAsync(async (req, res) => {
  const companyId = req.user.role === 'company_hr' || req.user.role === 'recruiter' ? req.user.company : req.params.companyId;
  const data = await analyticsService.getCompanyAnalytics(companyId);
  if (!data) throw ApiError.notFound('Company not found');
  sendSuccess(res, { message: 'Company analytics', data });
});

exports.aiReports = catchAsync(async (req, res) => {
  const data = await analyticsService.getAiReports(req.query);
  sendSuccess(res, { message: 'AI feature usage reports', data });
});

exports.adminReports = catchAsync(async (req, res) => {
  const data = await analyticsService.getAdminReports();
  sendSuccess(res, { message: 'Admin platform reports', data });
});