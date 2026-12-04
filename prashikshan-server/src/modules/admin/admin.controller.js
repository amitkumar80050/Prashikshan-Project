const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const adminService = require('./admin.service');

// Platform Overview
exports.getPlatformOverview = catchAsync(async (req, res) => {
  const overview = await adminService.getPlatformOverview();
  sendSuccess(res, { data: overview });
});

// User Management
exports.listUsers = catchAsync(async (req, res) => {
  const result = await adminService.listUsers(req.query);
  sendSuccess(res, { data: result.items, meta: result.pagination });
});

exports.updateUserStatus = catchAsync(async (req, res) => {
  const user = await adminService.updateUserStatus(req.params.id, req.body.isActive, req.user, req.ip, req.body.reason);
  sendSuccess(res, { message: `User status updated to ${req.body.isActive ? 'active' : 'inactive'}`, data: user });
});

exports.updateUserRole = catchAsync(async (req, res) => {
  const user = await adminService.updateUserRole(req.params.id, req.body.role, req.user, req.ip);
  sendSuccess(res, { message: `User role changed to ${req.body.role}`, data: user });
});

exports.bulkUserAction = catchAsync(async (req, res) => {
  const result = await adminService.bulkUserAction(req.body, req.user, req.ip);
  sendSuccess(res, { message: `Bulk action ${req.body.action} completed`, data: result });
});

exports.deactivateUser = catchAsync(async (req, res) => {
  const user = await adminService.deactivateUser(req.params.id, req.user, req.ip, req.body.reason);
  sendSuccess(res, { message: 'User deactivated', data: user });
});

exports.reactivateUser = catchAsync(async (req, res) => {
  const user = await adminService.reactivateUser(req.params.id, req.user, req.ip);
  sendSuccess(res, { message: 'User reactivated', data: user });
});

// Verification Queues
exports.listPendingColleges = catchAsync(async (req, res) => {
  const colleges = await adminService.listPendingColleges();
  sendSuccess(res, { data: colleges });
});

exports.verifyCollege = catchAsync(async (req, res) => {
  const college = await adminService.verifyCollege(req.params.id, req.body.decision || 'approved', req.user, req.ip);
  sendSuccess(res, { message: `College ${req.body.decision || 'approved'}`, data: college });
});

exports.listPendingCompanies = catchAsync(async (req, res) => {
  const companies = await adminService.listPendingCompanies();
  sendSuccess(res, { data: companies });
});

exports.verifyCompany = catchAsync(async (req, res) => {
  const company = await adminService.verifyCompany(req.params.id, req.body.decision || 'approved', req.user, req.ip);
  sendSuccess(res, { message: `Company ${req.body.decision || 'approved'}`, data: company });
});

exports.listPendingMentors = catchAsync(async (req, res) => {
  const result = await adminService.listPendingMentors(req.query);
  sendSuccess(res, { data: result.mentors, meta: result.pagination });
});

exports.reviewMentor = catchAsync(async (req, res) => {
  const user = await adminService.reviewMentor(req.params.id, req.body, req.user, req.ip);
  sendSuccess(res, { message: `Mentor ${req.body.decision}`, data: user });
});

exports.listPendingTrainers = catchAsync(async (req, res) => {
  const trainers = await adminService.listPendingTrainers();
  sendSuccess(res, { data: trainers });
});

exports.verifyTrainer = catchAsync(async (req, res) => {
  const trainer = await adminService.verifyTrainer(req.params.id, req.body.decision || 'approved', req.user, req.ip);
  sendSuccess(res, { message: `Trainer ${req.body.decision || 'approved'}`, data: trainer });
});

// Roles & Permissions (RBAC)
exports.getRolesAndPermissions = catchAsync(async (req, res) => {
  const data = await adminService.getRolesAndPermissions();
  sendSuccess(res, { data });
});

exports.updateRolePermissions = catchAsync(async (req, res) => {
  const role = await adminService.updateRolePermissions(req.params.role, req.body.permissions, req.user, req.ip);
  sendSuccess(res, { message: `Permissions updated for role ${req.params.role}`, data: role });
});

// Complaints & Reports
exports.listComplaints = catchAsync(async (req, res) => {
  const result = await adminService.listComplaints(req.query);
  sendSuccess(res, { data: result.items, meta: result.pagination, forumReports: result.forumReports });
});

exports.resolveComplaint = catchAsync(async (req, res) => {
  const resolved = await adminService.resolveComplaint(req.params.id, req.body, req.user, req.ip);
  sendSuccess(res, { message: `Complaint ${req.body.status || 'resolved'}`, data: resolved });
});

// Audit Logs
exports.listAuditLogs = catchAsync(async (req, res) => {
  const result = await adminService.listAuditLogs(req.query);
  sendSuccess(res, { data: result.logs, meta: result.pagination });
});

exports.listActivityLogs = catchAsync(async (req, res) => {
  const result = await adminService.listActivityLogs(req.query);
  sendSuccess(res, { data: result.logs, meta: result.pagination });
});

// Announcements
exports.createAnnouncement = catchAsync(async (req, res) => {
  const announcement = await adminService.createAnnouncement(req.body, req.user, req.ip);
  sendSuccess(res, { statusCode: 201, message: 'Announcement posted', data: announcement });
});

exports.listAnnouncements = catchAsync(async (req, res) => {
  const announcements = await adminService.listAnnouncements(req.user.role, req.query);
  sendSuccess(res, { data: announcements });
});

exports.updateAnnouncement = catchAsync(async (req, res) => {
  const announcement = await adminService.updateAnnouncement(req.params.id, req.body, req.user, req.ip);
  sendSuccess(res, { message: 'Announcement updated', data: announcement });
});

exports.deleteAnnouncement = catchAsync(async (req, res) => {
  await adminService.deleteAnnouncement(req.params.id, req.user, req.ip);
  sendSuccess(res, { message: 'Announcement deleted' });
});

// CMS
exports.upsertCmsPage = catchAsync(async (req, res) => {
  const page = await adminService.upsertCmsPage(req.body, req.user, req.ip);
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
  await adminService.deleteCmsPage(req.params.slug, req.user, req.ip);
  sendSuccess(res, { message: 'Page deleted' });
});

// Platform Settings
exports.getAllSettings = catchAsync(async (req, res) => {
  const settings = await adminService.getAllSettings();
  sendSuccess(res, { data: settings });
});

exports.upsertSetting = catchAsync(async (req, res) => {
  const setting = await adminService.upsertSetting(req.body, req.user, req.ip);
  sendSuccess(res, { message: 'Setting saved', data: setting });
});

exports.deleteSetting = catchAsync(async (req, res) => {
  await adminService.deleteSetting(req.params.key, req.user, req.ip);
  sendSuccess(res, { message: 'Setting deleted' });
});

exports.listContentCatalog = catchAsync(async (req, res) => {
  const items = await adminService.listContentCatalog(req.query);
  sendSuccess(res, { data: items });
});

exports.moderateContentItem = catchAsync(async (req, res) => {
  const item = await adminService.moderateContentItem(req.params.type, req.params.id, req.body, req.user, req.ip);
  sendSuccess(res, { message: 'Content moderated', data: item });
});

exports.getPlatformReports = catchAsync(async (req, res) => {
  const report = await adminService.getPlatformReports();
  sendSuccess(res, { data: report });
});

exports.getAiTriageSummary = catchAsync(async (req, res) => {
  const summary = await adminService.getAiTriageSummary();
  sendSuccess(res, { message: 'AI triage summary generated', data: summary });
});