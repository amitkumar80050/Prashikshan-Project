const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const ApiError = require('../../shared/ApiError');
const analyticsService = require('./analytics.service');
const Student = require('../../models/Student');

exports.placementAnalytics = catchAsync(async (req, res) => {
  const data = await analyticsService.getPlacementAnalytics(req.tenantFilter, req.query);
  sendSuccess(res, { message: 'Placement analytics', data });
});

exports.internshipAnalytics = catchAsync(async (req, res) => {
  const data = await analyticsService.getInternshipAnalytics(req.tenantFilter, req.query);
  sendSuccess(res, { message: 'Internship analytics', data });
});

exports.studentPerformance = catchAsync(async (req, res) => {
  let studentId = req.params.studentId;

  if (req.user.role === 'student') {
    const student = await Student.findOne({ user: req.user._id });
    studentId = student?._id;
  } else if (!studentId) {
    const student = await Student.findOne({ user: req.user._id });
    studentId = student?._id;
  }

  const data = await analyticsService.getStudentPerformanceAnalytics(studentId, req.query);
  if (!data) throw ApiError.notFound('Student performance data not found');
  sendSuccess(res, { message: 'Student performance analytics', data });
});

exports.companyAnalytics = catchAsync(async (req, res) => {
  const companyId =
    req.user.role === 'company_hr' || req.user.role === 'recruiter'
      ? req.user.company
      : req.params.companyId || req.query.companyId;

  if (!companyId) throw ApiError.badRequest('Company context required');
  const data = await analyticsService.getCompanyAnalytics(companyId, req.query);
  if (!data) throw ApiError.notFound('Company analytics not found');
  sendSuccess(res, { message: 'Company analytics', data });
});

exports.collegeAnalytics = catchAsync(async (req, res) => {
  const collegeId =
    req.user.role === 'college_admin' || req.user.role === 'placement_officer'
      ? req.user.college || req.user.collegeId
      : req.params.collegeId || req.query.collegeId;

  if (!collegeId) throw ApiError.badRequest('College context required');
  const data = await analyticsService.getCollegeAnalytics(collegeId, req.query);
  if (!data) throw ApiError.notFound('College analytics not found');
  sendSuccess(res, { message: 'College analytics', data });
});

exports.trainerAnalytics = catchAsync(async (req, res) => {
  const trainerId = req.user.role === 'trainer' ? req.user._id : req.params.trainerId || req.user._id;
  const data = await analyticsService.getTrainerAnalytics(trainerId, req.query);
  sendSuccess(res, { message: 'Trainer analytics', data });
});

exports.aiReports = catchAsync(async (req, res) => {
  const data = await analyticsService.getAiReports(req.query);
  sendSuccess(res, { message: 'AI feature usage reports', data });
});

exports.adminReports = catchAsync(async (req, res) => {
  const data = await analyticsService.getAdminReports(req.query);
  sendSuccess(res, { message: 'Admin platform reports', data });
});

exports.exportReport = catchAsync(async (req, res) => {
  const { type = 'placements', format = 'csv' } = req.query;
  const result = await analyticsService.exportReport(type, req.user, req.tenantFilter, req.query);

  if (format === 'csv') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report-${Date.now()}.csv"`);
    return res.status(200).send(result);
  }

  sendSuccess(res, { message: 'Report exported successfully', data: result });
});