const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const batchAttendanceService = require('./batchAttendance.service');

exports.markAttendance = catchAsync(async (req, res) => {
  const attendance = await batchAttendanceService.markAttendance(req.body, req.user.id);
  sendSuccess(res, { statusCode: 201, message: 'Attendance recorded', data: attendance });
});

exports.getForDate = catchAsync(async (req, res) => {
  const attendance = await batchAttendanceService.getAttendanceForDate(req.params.batchId, req.query.date);
  sendSuccess(res, { message: 'Attendance for date', data: attendance });
});

exports.getStudentSummary = catchAsync(async (req, res) => {
  const summary = await batchAttendanceService.getAttendanceSummaryForStudent(
    req.params.batchId,
    req.params.studentId
  );
  sendSuccess(res, { message: 'Attendance summary', data: summary });
});

exports.listForBatch = catchAsync(async (req, res) => {
  const sheets = await batchAttendanceService.listForBatch(req.params.batchId);
  sendSuccess(res, { message: 'Attendance history', data: sheets });
});