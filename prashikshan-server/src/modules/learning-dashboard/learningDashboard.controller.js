const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const learningDashboardService = require('./learningDashboard.service');

exports.studentDashboard = catchAsync(async (req, res) => {
  const dashboard = await learningDashboardService.getStudentDashboard(req.user.studentProfileId);
  sendSuccess(res, { message: 'Student learning dashboard', data: dashboard });
});

exports.instructorDashboard = catchAsync(async (req, res) => {
  const dashboard = await learningDashboardService.getInstructorDashboard(req.user.id);
  sendSuccess(res, { message: 'Instructor dashboard', data: dashboard });
});