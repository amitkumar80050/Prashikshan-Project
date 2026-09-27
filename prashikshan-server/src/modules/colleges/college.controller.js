const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const collegeService = require('./college.service');

exports.create = catchAsync(async (req, res) => {
  const college = await collegeService.createCollege(req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'College created', data: college });
});

exports.getById = catchAsync(async (req, res) => {
  const college = await collegeService.getCollege(req.params.id, req.user);
  sendSuccess(res, { data: college });
});

exports.update = catchAsync(async (req, res) => {
  const college = await collegeService.updateCollege(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'College updated', data: college });
});

exports.verify = catchAsync(async (req, res) => {
  const college = await collegeService.verifyCollege(req.params.id, req.user);
  sendSuccess(res, { message: 'College verified', data: college });
});

exports.list = catchAsync(async (req, res) => {
  const result = await collegeService.listColleges(req.query);
  sendSuccess(res, { message: 'Colleges retrieved', data: result.colleges, meta: result.pagination });
});

// Departments
exports.addDepartment = catchAsync(async (req, res) => {
  const college = await collegeService.addDepartment(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Department added', data: college });
});

exports.updateDepartment = catchAsync(async (req, res) => {
  const college = await collegeService.updateDepartment(req.params.id, req.params.deptId, req.body, req.user);
  sendSuccess(res, { message: 'Department updated', data: college });
});

exports.removeDepartment = catchAsync(async (req, res) => {
  const college = await collegeService.removeDepartment(req.params.id, req.params.deptId, req.user);
  sendSuccess(res, { message: 'Department removed', data: college });
});

// Faculty
exports.listFaculty = catchAsync(async (req, res) => {
  const result = await collegeService.listFaculty(req.params.id, req.query, req.user);
  sendSuccess(res, { message: 'Faculty retrieved', data: result.faculty, meta: result.pagination });
});

exports.inviteFaculty = catchAsync(async (req, res) => {
  const user = await collegeService.inviteFaculty(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Faculty invited', data: user });
});

exports.removeFaculty = catchAsync(async (req, res) => {
  const user = await collegeService.removeFacultyMember(req.params.id, req.params.userId, req.user);
  sendSuccess(res, { message: 'Faculty member deactivated', data: user });
});

// Attendance
exports.markAttendance = catchAsync(async (req, res) => {
  const result = await collegeService.markAttendance(req.params.id, req.body.entries, req.user);
  sendSuccess(res, { message: 'Attendance recorded', data: result });
});

exports.getAttendanceSummary = catchAsync(async (req, res) => {
  const result = await collegeService.getAttendanceSummary(req.params.id, req.query, req.user);
  sendSuccess(res, { data: result });
});

// Notices
exports.createNotice = catchAsync(async (req, res) => {
  const notice = await collegeService.createNotice(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Notice posted', data: notice });
});

exports.listNotices = catchAsync(async (req, res) => {
  const notices = await collegeService.listNotices(req.params.id, req.user.role);
  sendSuccess(res, { data: notices });
});

exports.deleteNotice = catchAsync(async (req, res) => {
  await collegeService.deleteNotice(req.params.id, req.params.noticeId, req.user);
  sendSuccess(res, { message: 'Notice deleted' });
});

// Reports & analytics
exports.getPlacementReport = catchAsync(async (req, res) => {
  const report = await collegeService.getPlacementReport(req.params.id, req.user);
  sendSuccess(res, { data: report });
});

exports.getDashboard = catchAsync(async (req, res) => {
  const summary = await collegeService.getDashboardSummary(req.params.id, req.user);
  sendSuccess(res, { data: summary });
});