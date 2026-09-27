const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const adminService = require('./admin.service');

// Mentor approvals
exports.listPendingMentors = catchAsync(async (req, res) => {
  const result = await adminService.listPendingMentors(req.query);
  sendSuccess(res, { data: result.mentors, meta: result.pagination });
});

exports.reviewMentor = catchAsync(async (req, res) => {
  const user = await adminService.reviewMentor(req.params.id, req.body, req.user, req.ip);
  sendSuccess(res, { message: `Mentor ${req.body.decision}`, data: user });
});

// Company verification
exports.listPendingCompanies = catchAsync(async (req, res) => {
  const companies = await adminService.listPendingCompanies();
  sendSuccess(res, { data: companies });
});

exports.verifyCompany = catchAsync(async (req, res) => {
  const company = await adminService.verifyCompany(req.params.id, req.user, req.ip);
  sendSuccess(res, { message: 'Company verified', data: company });
});

// User management
exports.deactivateUser = catchAsync(async (req, res) => {
  const user = await adminService.deactivateUser(req.params.id, req.user, req.ip, req.body.reason);
  sendSuccess(res, { message: 'User deactivated', data: user });
});

exports.reactivateUser = catchAsync(async (req, res) => {
  const user = await adminService.reactivateUser(req.params.id, req.user, req.ip);
  sendSuccess(res, { message: 'User reactivated', data: user });
});

// Platform overview
exports.getPlatformOverview = catchAsync(async (req, res) => {
  const overview = await adminService.getPlatformOverview();
  sendSuccess(res, { data: overview });
});

// Audit logs
exports.listAuditLogs = catchAsync(async (req, res) => {
  const result = await adminService.listAuditLogs(req.query);
  sendSuccess(res, { data: result.logs, meta: result.pagination });
});

// Announcements
exports.createAnnouncement = catchAsync(async (req, res) => {
  const announcement = await adminService.createAnnouncement(req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Announcement posted', data: announcement });
});

exports.listAnnouncements = catchAsync(async (req, res) => {
  const announcements = await adminService.listAnnouncements(req.user.role);
  sendSuccess(res, { data: announcements });
});

exports.updateAnnouncement = catchAsync(async (req, res) => {
  const announcement = await adminService.updateAnnouncement(req.params.id, req.body);
  sendSuccess(res, { message: 'Announcement updated', data: announcement });
});

exports.deleteAnnouncement = catchAsync(async (req, res) => {
  await adminService.deleteAnnouncement(req.params.id);
  sendSuccess(res, { message: 'Announcement deleted' });
});

// CMS
exports.upsertCmsPage = catchAsync(async (req, res) => {
  const page = await adminService.upsertCmsPage(req.body, req.user);
  sendSuccess(res, { message: 'Page saved', data: page });
});

exports.getCmsPage = catchAsync(async (req, res) => {
  const page = await adminService.getCmsPage(req.params.slug);
  sendSuccess(res, { data: page });
});

exports.listCmsPages = catchAsync(async (req, res) => {
  const pages = await adminService.listCmsPages();
  sendSuccess(res, { data: pages });
});

exports.deleteCmsPage = catchAsync(async (req, res) => {
  await adminService.deleteCmsPage(req.params.slug);
  sendSuccess(res, { message: 'Page deleted' });
});

// Platform settings
exports.getAllSettings = catchAsync(async (req, res) => {
  const settings = await adminService.getAllSettings();
  sendSuccess(res, { data: settings });
});

exports.upsertSetting = catchAsync(async (req, res) => {
  const setting = await adminService.upsertSetting(req.body, req.user);
  sendSuccess(res, { message: 'Setting saved', data: setting });
});

exports.deleteSetting = catchAsync(async (req, res) => {
  await adminService.deleteSetting(req.params.key);
  sendSuccess(res, { message: 'Setting deleted' });
});

exports.listActivityLogs = catchAsync(async (req, res) => {
  const result = await adminService.listActivityLogs(req.query);
  sendSuccess(res, { data: result.logs, meta: result.pagination });
});