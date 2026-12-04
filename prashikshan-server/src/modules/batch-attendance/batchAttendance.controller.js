const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const batchAttendanceService = require('./batchAttendance.service');
const { getStudentProfileId } = require('../../utils/studentProfile');

exports.markAttendance = catchAsync(async (req, res) => {
  const attendance = await batchAttendanceService.markAttendance(req.body, req.user.id, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Attendance recorded', data: attendance });
});

exports.getForDate = catchAsync(async (req, res) => {
  const attendance = await batchAttendanceService.getAttendanceForDate(req.params.batchId, req.query.date, req.user);
  sendSuccess(res, { message: 'Attendance for date', data: attendance });
});

exports.getStudentSummary = catchAsync(async (req, res) => {
  const studentId = req.user.role === 'student'
    ? await getStudentProfileId(req.user._id)
    : req.params.studentId;
  const summary = await batchAttendanceService.getAttendanceSummaryForStudent(
    req.params.batchId,
    studentId,
    req.user
  );
  sendSuccess(res, { message: 'Attendance summary', data: summary });
});

exports.listForBatch = catchAsync(async (req, res) => {
  const sheets = await batchAttendanceService.listForBatch(req.params.batchId, req.user);
  sendSuccess(res, { message: 'Attendance history', data: sheets });
});