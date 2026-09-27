const User = require('../../models/User');
const Company = require('../../models/Company');
const College = require('../../models/College');
const Student = require('../../models/Student');
const AuditLog = require('../../models/AuditLog');
const Announcement = require('../../models/Announcement');
const CmsPage = require('../../models/CmsPage');
const PlatformSetting = require('../../models/PlatformSetting');
const ApiError = require('../../shared/ApiError');
const { logAction } = require('../../utils/auditLogger');
const notificationService = require('../notifications/notification.service');
const ActivityLog = require('../../models/ActivityLog');


// --- Mentor approvals ---

exports.listPendingMentors = async ({ page = 1, limit = 20 }) => {
  const query = { role: 'mentor', 'mentorApproval.status': 'pending' };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [mentors, total] = await Promise.all([
    User.find(query).skip((pageNum - 1) * limitNum).limit(limitNum).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  return { mentors: mentors.map((m) => m.toSafeObject()), pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

exports.reviewMentor = async (userId, { decision, reason }, actor, ip) => {
  const user = await User.findOne({ _id: userId, role: 'mentor' });
  if (!user) throw ApiError.notFound('Mentor not found');
  if (user.mentorApproval.status !== 'pending') throw ApiError.conflict('This mentor has already been reviewed');

  user.mentorApproval.status = decision;
  user.mentorApproval.reviewedBy = actor.id;
  user.mentorApproval.reviewedAt = new Date();
  if (decision === 'rejected') user.mentorApproval.rejectionReason = reason;
  if (decision === 'rejected') user.isActive = false;

  await user.save();

  await logAction({ actor: actor.id, action: `mentor.${decision}`, targetType: 'User', targetId: user._id, ip });

  await notificationService.create({
    recipient: user._id,
    type: 'system',
    title: decision === 'approved' ? 'Your mentor application was approved' : 'Your mentor application was rejected',
    body: decision === 'rejected' ? reason : 'You can now access mentor features.',
    sendEmailToo: true,
    recipientEmail: user.email,
    recipientName: user.firstName,
  });

  return user.toSafeObject();
};

// --- Company verification (wraps Phase 12's company service + adds audit log) ---

exports.verifyCompany = async (companyId, actor, ip) => {
  const company = await Company.findById(companyId);
  if (!company) throw ApiError.notFound('Company not found');

  company.isVerified = true;
  company.verifiedBy = actor.id;
  company.verifiedAt = new Date();
  await company.save();

  await logAction({ actor: actor.id, action: 'company.verify', targetType: 'Company', targetId: company._id, ip });
  return company;
};

exports.listPendingCompanies = async () => {
  return Company.find({ isVerified: false }).sort({ createdAt: -1 });
};

// --- Platform-wide user management (audit-logged wrapper over Phase 6 actions) ---

exports.deactivateUser = async (userId, actor, ip, reason) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  user.isActive = false;
  await user.save();

  await logAction({ actor: actor.id, action: 'user.deactivate', targetType: 'User', targetId: user._id, metadata: { reason }, ip });
  return user.toSafeObject();
};

exports.reactivateUser = async (userId, actor, ip) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  user.isActive = true;
  await user.save();

  await logAction({ actor: actor.id, action: 'user.reactivate', targetType: 'User', targetId: user._id, ip });
  return user.toSafeObject();
};

// --- Platform reports ---

exports.getPlatformOverview = async () => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [totalUsers, totalStudents, totalColleges, totalCompanies, verifiedColleges, verifiedCompanies, pendingMentors, recentAuditCount, usersByRole] = await Promise.all([
    User.countDocuments(),
    Student.countDocuments(),
    College.countDocuments(),
    Company.countDocuments(),
    College.countDocuments({ isVerified: true }),
    Company.countDocuments({ isVerified: true }),
    User.countDocuments({ role: 'mentor', 'mentorApproval.status': 'pending' }),
    AuditLog.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
  ]);

  return {
    totalUsers,
    totalStudents,
    totalColleges,
    totalCompanies,
    verifiedColleges,
    verifiedCompanies,
    pendingMentorApprovals: pendingMentors,
    recentAuditCount,
    usersByRole: usersByRole.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
  };
};

// --- Audit logs ---

exports.listAuditLogs = async ({ page = 1, limit = 50, action, actor, targetType }) => {
  const query = {};
  if (action) query.action = new RegExp(action, 'i');
  if (actor) query.actor = actor;
  if (targetType) query.targetType = targetType;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .populate('actor', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    AuditLog.countDocuments(query),
  ]);

  return { logs, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

// --- Announcements ---

exports.createAnnouncement = async (payload, actor) => {
  return Announcement.create({ ...payload, postedBy: actor.id });
};

exports.listAnnouncements = async (userRole) => {
  const query = { isActive: true, $or: [{ targetRoles: { $size: 0 } }, { targetRoles: userRole }] };
  return Announcement.find(query).sort({ isPinned: -1, createdAt: -1 }).limit(20);
};

exports.updateAnnouncement = async (id, updates) => {
  const announcement = await Announcement.findByIdAndUpdate(id, updates, { new: true });
  if (!announcement) throw ApiError.notFound('Announcement not found');
  return announcement;
};

exports.deleteAnnouncement = async (id) => {
  const announcement = await Announcement.findByIdAndDelete(id);
  if (!announcement) throw ApiError.notFound('Announcement not found');
};

// --- CMS ---

exports.upsertCmsPage = async (payload, actor) => {
  return CmsPage.findOneAndUpdate(
    { slug: payload.slug },
    { ...payload, updatedBy: actor.id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

exports.getCmsPage = async (slug) => {
  const page = await CmsPage.findOne({ slug, isPublished: true });
  if (!page) throw ApiError.notFound('Page not found');
  return page;
};

exports.listCmsPages = async () => {
  return CmsPage.find().sort({ updatedAt: -1 });
};

exports.deleteCmsPage = async (slug) => {
  const page = await CmsPage.findOneAndDelete({ slug });
  if (!page) throw ApiError.notFound('Page not found');
};

// --- Platform settings ---

exports.getAllSettings = async () => {
  return PlatformSetting.find().sort({ key: 1 });
};

exports.upsertSetting = async ({ key, value, description }, actor) => {
  return PlatformSetting.findOneAndUpdate(
    { key },
    { value, description, updatedBy: actor.id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

exports.deleteSetting = async (key) => {
  const setting = await PlatformSetting.findOneAndDelete({ key });
  if (!setting) throw ApiError.notFound('Setting not found');
};


exports.listActivityLogs = async ({ page = 1, limit = 50, userId, path, method, minStatus }) => {
  const query = {};
  if (userId) query.user = userId;
  if (path) query.path = new RegExp(path, 'i');
  if (method) query.method = method.toUpperCase();
  if (minStatus) query.statusCode = { $gte: parseInt(minStatus, 10) };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));

  const [logs, total] = await Promise.all([
    ActivityLog.find(query)
      .populate('user', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    ActivityLog.countDocuments(query),
  ]);

  return { logs, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};