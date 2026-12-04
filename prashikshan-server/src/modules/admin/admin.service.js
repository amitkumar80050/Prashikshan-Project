const User = require('../../models/User');
const Company = require('../../models/Company');
const College = require('../../models/College');
const Student = require('../../models/Student');
const Trainer = require('../../models/Trainer');
const AuditLog = require('../../models/AuditLog');
const Announcement = require('../../models/Announcement');
const CmsPage = require('../../models/CmsPage');
const PlatformSetting = require('../../models/PlatformSetting');
const Role = require('../../models/Role');
const Permission = require('../../models/Permission');
const Complaint = require('../../models/Complaint');
const ForumReport = require('../../models/ForumReport');
const ApiError = require('../../shared/ApiError');
const { logAction } = require('../../utils/auditLogger');
const notificationService = require('../notifications/notification.service');
const ActivityLog = require('../../models/ActivityLog');
const { USER_ROLES } = require('../../utils/constants');

// Default System Permissions
const SYSTEM_PERMISSIONS = [
  { code: 'users.view', name: 'View Users', module: 'users', description: 'Can view platform users' },
  { code: 'users.manage', name: 'Manage Users', module: 'users', description: 'Can activate, deactivate, or edit user roles' },
  { code: 'users.bulk_actions', name: 'Bulk User Actions', module: 'users', description: 'Can perform bulk status/role operations' },
  { code: 'verifications.view', name: 'View Verifications', module: 'verification', description: 'Can inspect pending verification queues' },
  { code: 'verifications.manage', name: 'Approve / Reject Verifications', module: 'verification', description: 'Can verify colleges, companies, mentors, trainers' },
  { code: 'content.view', name: 'View Content', module: 'content', description: 'Can view public announcements and CMS pages' },
  { code: 'content.manage', name: 'Manage Content', module: 'content', description: 'Can create and publish CMS pages and announcements' },
  { code: 'reports.view', name: 'View Reports & Complaints', module: 'reports', description: 'Can inspect grievances and content reports' },
  { code: 'reports.resolve', name: 'Resolve Complaints', module: 'reports', description: 'Can resolve or dismiss complaints and reports' },
  { code: 'audit.view', name: 'View Audit Logs', module: 'audit', description: 'Can view immutable audit trails' },
  { code: 'settings.view', name: 'View Settings', module: 'settings', description: 'Can view platform configuration' },
  { code: 'settings.manage', name: 'Manage Settings', module: 'settings', description: 'Can alter system settings and feature flags' },
  { code: 'roles.view', name: 'View Roles & RBAC', module: 'roles', description: 'Can view roles and granted permissions' },
  { code: 'roles.manage', name: 'Manage Roles & RBAC', module: 'roles', description: 'Can modify role permissions matrix' },
];

// --- Platform Users Management ---

exports.listUsers = async ({ page = 1, limit = 20, search, role, status, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const query = {};

  if (search) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  if (role) {
    query.role = role;
  }

  if (status === 'active') {
    query.isActive = true;
  } else if (status === 'inactive') {
    query.isActive = false;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [rawUsers, total] = await Promise.all([
    User.find(query)
      .populate('college', 'name code')
      .populate('company', 'name')
      .sort({ [sortBy]: sortDirection })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  const items = rawUsers.map((u) => {
    const safe = u.toSafeObject();
    return {
      ...safe,
      _id: u._id,
      name: `${u.firstName} ${u.lastName}`.trim(),
    };
  });

  return {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

exports.updateUserStatus = async (userId, isActive, actor, ip, reason = '') => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  const oldStatus = user.isActive;
  user.isActive = isActive;
  await user.save();

  await logAction({
    actor: actor.id,
    action: isActive ? 'user.reactivate' : 'user.deactivate',
    targetType: 'User',
    targetId: user._id,
    metadata: { previousState: oldStatus, newState: isActive, reason },
    ip,
  });

  const safe = user.toSafeObject();
  return { ...safe, _id: user._id, name: `${user.firstName} ${user.lastName}`.trim() };
};

exports.updateUserRole = async (userId, newRole, actor, ip) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  const oldRole = user.role;
  user.role = newRole;
  await user.save();

  await logAction({
    actor: actor.id,
    action: 'user.change_role',
    targetType: 'User',
    targetId: user._id,
    metadata: { oldRole, newRole },
    ip,
  });

  const safe = user.toSafeObject();
  return { ...safe, _id: user._id, name: `${user.firstName} ${user.lastName}`.trim() };
};

exports.bulkUserAction = async ({ userIds, action, role, reason = '' }, actor, ip) => {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    throw ApiError.badRequest('No users selected for bulk operation');
  }

  let result;
  if (action === 'activate') {
    result = await User.updateMany({ _id: { $in: userIds } }, { $set: { isActive: true } });
  } else if (action === 'deactivate') {
    result = await User.updateMany({ _id: { $in: userIds } }, { $set: { isActive: false } });
  } else if (action === 'change_role') {
    if (!role) throw ApiError.badRequest('Role is required for bulk role reassignment');
    result = await User.updateMany({ _id: { $in: userIds } }, { $set: { role } });
  } else if (action === 'delete') {
    result = await User.deleteMany({ _id: { $in: userIds } });
  } else {
    throw ApiError.badRequest(`Unsupported bulk action: ${action}`);
  }

  await logAction({
    actor: actor.id,
    action: `user.bulk_${action}`,
    targetType: 'User',
    metadata: {
      affectedCount: result.modifiedCount || result.deletedCount || userIds.length,
      userIds,
      role,
      reason,
    },
    ip,
  });

  return {
    success: true,
    action,
    affectedCount: result.modifiedCount || result.deletedCount || userIds.length,
  };
};

exports.deactivateUser = async (userId, actor, ip, reason) => {
  return exports.updateUserStatus(userId, false, actor, ip, reason);
};

exports.reactivateUser = async (userId, actor, ip) => {
  return exports.updateUserStatus(userId, true, actor, ip);
};

// --- Verification Queue: Mentors, Companies, Colleges, Trainers ---

exports.listPendingMentors = async ({ page = 1, limit = 20 }) => {
  const query = { role: 'mentor', 'mentorApproval.status': 'pending' };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [mentors, total] = await Promise.all([
    User.find(query).skip((pageNum - 1) * limitNum).limit(limitNum).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  return {
    mentors: mentors.map((m) => {
      const safe = m.toSafeObject();
      return { ...safe, _id: m._id };
    }),
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  };
};

exports.reviewMentor = async (userId, { decision, reason }, actor, ip) => {
  const user = await User.findOne({ _id: userId, role: 'mentor' });
  if (!user) throw ApiError.notFound('Mentor not found');
  if (user.mentorApproval && user.mentorApproval.status !== 'pending') {
    throw ApiError.conflict('This mentor has already been reviewed');
  }

  user.mentorApproval = user.mentorApproval || {};
  user.mentorApproval.status = decision;
  user.mentorApproval.reviewedBy = actor.id;
  user.mentorApproval.reviewedAt = new Date();
  if (decision === 'rejected') user.mentorApproval.rejectionReason = reason;
  if (decision === 'rejected') user.isActive = false;

  await user.save();

  await logAction({ actor: actor.id, action: `mentor.${decision}`, targetType: 'User', targetId: user._id, ip, metadata: { reason } });

  await notificationService.create({
    recipient: user._id,
    type: 'system',
    title: decision === 'approved' ? 'Your mentor application was approved' : 'Your mentor application was rejected',
    body: decision === 'rejected' ? reason : 'You can now access mentor features.',
    sendEmailToo: true,
    recipientEmail: user.email,
    recipientName: user.firstName,
  });

  return { ...user.toSafeObject(), _id: user._id };
};

exports.listPendingCompanies = async () => {
  return Company.find({ isVerified: false }).sort({ createdAt: -1 });
};

exports.verifyCompany = async (companyId, decision = 'approved', actor, ip) => {
  const company = await Company.findById(companyId);
  if (!company) throw ApiError.notFound('Company not found');

  const isApproved = decision !== 'rejected';
  company.isVerified = isApproved;
  company.verifiedBy = actor.id;
  company.verifiedAt = new Date();
  await company.save();

  await logAction({
    actor: actor.id,
    action: isApproved ? 'company.verify' : 'company.reject',
    targetType: 'Company',
    targetId: company._id,
    metadata: { decision },
    ip,
  });

  return company;
};

exports.listPendingColleges = async () => {
  return College.find({ isVerified: false }).sort({ createdAt: -1 });
};

exports.verifyCollege = async (collegeId, decision = 'approved', actor, ip) => {
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');

  const isApproved = decision !== 'rejected';
  college.isVerified = isApproved;
  college.verifiedBy = actor.id;
  college.verifiedAt = new Date();
  await college.save();

  await logAction({
    actor: actor.id,
    action: isApproved ? 'college.verify' : 'college.reject',
    targetType: 'College',
    targetId: college._id,
    metadata: { decision },
    ip,
  });

  return college;
};

exports.listPendingTrainers = async () => {
  return Trainer.find({ isActive: false }).populate('user', 'firstName lastName email').sort({ createdAt: -1 });
};

exports.verifyTrainer = async (trainerId, decision = 'approved', actor, ip) => {
  const trainer = await Trainer.findById(trainerId);
  if (!trainer) throw ApiError.notFound('Trainer profile not found');

  const isApproved = decision !== 'rejected';
  trainer.isActive = isApproved;
  await trainer.save();

  await logAction({
    actor: actor.id,
    action: isApproved ? 'trainer.verify' : 'trainer.reject',
    targetType: 'Trainer',
    targetId: trainer._id,
    metadata: { decision },
    ip,
  });

  return trainer;
};

// --- Roles & Permissions (RBAC Matrix) ---

async function ensureDefaultRbac() {
  // Ensure default permissions exist
  const count = await Permission.countDocuments();
  if (count === 0) {
    await Permission.insertMany(SYSTEM_PERMISSIONS);
  }

  // Ensure default roles exist
  const rolesCount = await Role.countDocuments();
  if (rolesCount === 0) {
    const allPermCodes = SYSTEM_PERMISSIONS.map((p) => p.code);
    const defaultRoles = [
      {
        name: USER_ROLES.SUPER_ADMIN,
        displayName: 'Super Admin',
        description: 'Complete platform control, governance, RBAC and audit authority',
        permissions: allPermCodes,
        isSystem: true,
      },
      {
        name: USER_ROLES.COLLEGE_ADMIN,
        displayName: 'College Administrator',
        description: 'Manages institution, departments, faculty, and student records',
        permissions: ['users.view', 'verifications.view', 'content.view', 'reports.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.PLACEMENT_OFFICER,
        displayName: 'Placement Officer',
        description: 'Oversees campus recruitment drives, interviews, and job placements',
        permissions: ['users.view', 'content.view', 'reports.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.COMPANY_HR,
        displayName: 'Company HR',
        description: 'Posts job/internship openings and oversees hiring pipelines',
        permissions: ['users.view', 'content.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.RECRUITER,
        displayName: 'Recruiter',
        description: 'Assesses candidate profiles and schedules interviews',
        permissions: ['content.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.MENTOR,
        displayName: 'Industry Mentor',
        description: 'Provides 1:1 mentorship and project feedback',
        permissions: ['content.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.TRAINER,
        displayName: 'Technical Trainer',
        description: 'Conducts batch training courses and assessments',
        permissions: ['content.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.STUDENT,
        displayName: 'Student / Learner',
        description: 'Applies to jobs, learns courses, participates in hackathons',
        permissions: ['content.view'],
        isSystem: true,
      },
      {
        name: USER_ROLES.ALUMNI,
        displayName: 'Alumni Networker',
        description: 'Provides referrals, career guidance, and networking',
        permissions: ['content.view'],
        isSystem: true,
      },
    ];
    await Role.insertMany(defaultRoles);
  }
}

exports.getRolesAndPermissions = async () => {
  await ensureDefaultRbac();

  const [roles, permissions] = await Promise.all([
    Role.find().sort({ isSystem: -1, name: 1 }),
    Permission.find().sort({ module: 1, name: 1 }),
  ]);

  return { roles, permissions };
};

exports.updateRolePermissions = async (roleName, permissions, actor, ip) => {
  await ensureDefaultRbac();

  const role = await Role.findOne({ name: roleName.toLowerCase() });
  if (!role) throw ApiError.notFound(`Role ${roleName} not found`);

  const previousPermissions = [...role.permissions];
  role.permissions = permissions;
  role.updatedBy = actor.id;
  await role.save();

  await logAction({
    actor: actor.id,
    action: 'role.update_permissions',
    targetType: 'Role',
    targetId: role._id,
    metadata: {
      role: role.name,
      previousPermissions,
      newPermissions: permissions,
    },
    ip,
  });

  return role;
};

// --- Complaints & Reports Governance ---

exports.listComplaints = async ({ page = 1, limit = 20, status, category }) => {
  const query = {};
  if (status) query.status = status;
  if (category) query.category = category;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [complaints, total, forumReports] = await Promise.all([
    Complaint.find(query)
      .populate('complainant', 'firstName lastName email')
      .populate('resolvedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Complaint.countDocuments(query),
    ForumReport.find(status ? { status } : {})
      .populate('reporter', 'firstName lastName email')
      .limit(20)
      .sort({ createdAt: -1 }),
  ]);

  // Combine domain complaints and forum reports
  const combinedReports = complaints.map((c) => ({
    _id: c._id,
    type: 'complaint',
    category: c.category,
    subject: c.subject,
    description: c.description,
    targetType: c.targetType,
    targetId: c.targetId,
    priority: c.priority,
    status: c.status,
    complainant: c.complainant,
    resolutionNote: c.resolutionNote,
    resolvedBy: c.resolvedBy,
    resolvedAt: c.resolvedAt,
    createdAt: c.createdAt,
  }));

  return {
    items: combinedReports,
    forumReports,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

exports.resolveComplaint = async (complaintId, { status = 'resolved', resolutionNote = '' }, actor, ip) => {
  // First check Complaint
  let complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    // Check ForumReport fallback
    const report = await ForumReport.findById(complaintId);
    if (!report) throw ApiError.notFound('Complaint or report not found');

    report.status = status;
    report.resolutionNote = resolutionNote;
    report.resolvedBy = actor.id;
    report.resolvedAt = new Date();
    await report.save();

    await logAction({
      actor: actor.id,
      action: `forum_report.${status}`,
      targetType: 'ForumReport',
      targetId: report._id,
      metadata: { resolutionNote, status },
      ip,
    });
    return report;
  }

  complaint.status = status;
  complaint.resolutionNote = resolutionNote;
  complaint.resolvedBy = actor.id;
  complaint.resolvedAt = new Date();
  await complaint.save();

  await logAction({
    actor: actor.id,
    action: `complaint.${status}`,
    targetType: 'Complaint',
    targetId: complaint._id,
    metadata: { resolutionNote, status },
    ip,
  });

  return complaint;
};

// --- Platform Overview & Governance Summary ---

exports.getPlatformOverview = async () => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [
    totalUsers,
    totalStudents,
    totalColleges,
    totalCompanies,
    verifiedColleges,
    verifiedCompanies,
    pendingMentors,
    recentAuditCount,
    usersByRole,
    pendingComplaints,
    unverifiedTrainers,
  ] = await Promise.all([
    User.countDocuments(),
    Student.countDocuments(),
    College.countDocuments(),
    Company.countDocuments(),
    College.countDocuments({ isVerified: true }),
    Company.countDocuments({ isVerified: true }),
    User.countDocuments({ role: 'mentor', 'mentorApproval.status': 'pending' }),
    AuditLog.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Complaint.countDocuments({ status: 'pending' }),
    Trainer.countDocuments({ isActive: false }),
  ]);

  return {
    totalUsers,
    totalStudents,
    totalColleges,
    totalCompanies,
    verifiedColleges,
    verifiedCompanies,
    pendingColleges: Math.max(0, totalColleges - verifiedColleges),
    pendingCompanies: Math.max(0, totalCompanies - verifiedCompanies),
    pendingMentorApprovals: pendingMentors,
    pendingTrainers: unverifiedTrainers,
    pendingComplaints,
    recentAuditCount,
    usersByRole: usersByRole.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
  };
};

// --- Audit Logs (Attributable Admin Events) ---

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

exports.listContentCatalog = async ({ type = 'courses', search = '' } = {}) => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Project = require('../../models/Project');

  const regex = search ? new RegExp(search, 'i') : null;
  const filter = regex ? { $or: [{ title: regex }, { name: regex }] } : {};

  switch (type) {
    case 'colleges':
      return College.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'companies':
      return Company.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'jobs':
      return Job.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'internships':
      return Internship.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'projects':
      return Project.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'courses':
    default:
      return Course.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  }
};

exports.moderateContentItem = async (type, id, { status, isVerified, isFeatured, reason }, actor, ip) => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Project = require('../../models/Project');

  const map = {
    colleges: College,
    companies: Company,
    jobs: Job,
    internships: Internship,
    projects: Project,
    courses: Course,
  };
  const Model = map[type];
  if (!Model) throw ApiError.badRequest(`Unsupported content type "${type}"`);

  const doc = await Model.findById(id);
  if (!doc) throw ApiError.notFound('Content item not found');

  const prev = { status: doc.status, isVerified: doc.isVerified, isFeatured: doc.isFeatured };
  if (status !== undefined) doc.status = status;
  if (typeof isVerified === 'boolean') doc.isVerified = isVerified;
  if (typeof isFeatured === 'boolean') doc.isFeatured = isFeatured;
  await doc.save();

  await logAction({
    actor: actor.id,
    action: `content.moderate.${type}`,
    targetType: type,
    targetId: doc._id,
    metadata: { before: prev, after: { status: doc.status, isVerified: doc.isVerified, isFeatured: doc.isFeatured }, reason },
    ip,
  });

  return doc;
};

exports.getPlatformReports = async () => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const PlacementDrive = require('../../models/PlacementDrive');
  const PlacementOffer = require('../../models/PlacementOffer');

  const [overview, totalCourses, totalJobs, totalInternships, totalDrives, totalOffers] = await Promise.all([
    exports.getPlatformOverview(),
    Course.countDocuments(),
    Job.countDocuments(),
    Internship.countDocuments(),
    PlacementDrive.countDocuments(),
    PlacementOffer.countDocuments(),
  ]);

  return {
    overview,
    modules: {
      totalCourses,
      totalJobs,
      totalInternships,
      totalDrives,
      totalOffers,
    },
    generatedAt: new Date().toISOString(),
  };
};

exports.getAiTriageSummary = async () => {
  const overview = await exports.getPlatformOverview();
  const pendingVerifications =
    (overview.pendingColleges || 0) +
    (overview.pendingCompanies || 0) +
    (overview.pendingMentorApprovals || 0) +
    (overview.pendingTrainers || 0);

  const priorityAlerts = [];
  if (overview.pendingComplaints > 0) {
    priorityAlerts.push(`${overview.pendingComplaints} open complaint(s) require triage.`);
  }
  if (pendingVerifications > 0) {
    priorityAlerts.push(`${pendingVerifications} entity verification(s) awaiting Super Admin decision.`);
  }
  if (priorityAlerts.length === 0) {
    priorityAlerts.push('All verification and complaint queues are currently clear.');
  }

  return {
    pendingVerifications,
    pendingComplaints: overview.pendingComplaints || 0,
    totalUsers: overview.totalUsers || 0,
    recentAuditCount: overview.recentAuditCount || 0,
    priorityAlerts,
    executiveBrief: `Platform governs ${overview.totalUsers || 0} users across ${overview.totalColleges || 0} colleges and ${overview.totalCompanies || 0} companies. ${priorityAlerts.join(' ')} Every action remains human-approved and logged in AuditLog.`,
    generatedAt: new Date().toISOString(),
  };
};

// --- Announcements ---

exports.createAnnouncement = async (payload, actor, ip) => {
  const actorId = actor.id || actor._id;
  let targetRoles = Array.isArray(payload.targetRoles) ? payload.targetRoles : [];
  if (payload.audience && targetRoles.length === 0) {
    if (payload.audience !== 'all') {
      targetRoles = [payload.audience];
    }
  }

  const announcement = await Announcement.create({
    ...payload,
    targetRoles,
    postedBy: actorId,
  });

  await logAction({
    actor: actorId,
    action: 'announcement.create',
    targetType: 'Announcement',
    targetId: announcement._id,
    metadata: { title: payload.title },
    ip,
  });

  return Announcement.findById(announcement._id).populate('postedBy', 'name firstName lastName email avatar role');
};

exports.listAnnouncements = async (userRole, filters = {}) => {
  const query = {};
  if (userRole && userRole !== 'super_admin') {
    query.isActive = true;
    query.$or = [{ targetRoles: { $size: 0 } }, { targetRoles: userRole }];
    query.$and = [
      {
        $or: [
          { expiresAt: { $exists: false } },
          { expiresAt: null },
          { expiresAt: { $gt: new Date() } },
        ],
      },
    ];
  } else {
    if (filters.status === 'active') {
      query.isActive = true;
    } else if (filters.status === 'inactive') {
      query.isActive = false;
    }
  }

  if (filters.targetRole && filters.targetRole !== 'all') {
    query.targetRoles = filters.targetRole;
  }
  if (filters.category && filters.category !== 'all') {
    query.category = filters.category;
  }
  if (filters.priority && filters.priority !== 'all') {
    query.priority = filters.priority;
  }
  if (filters.search && filters.search.trim()) {
    const searchRegex = { $regex: filters.search.trim(), $options: 'i' };
    query.$or = [{ title: searchRegex }, { body: searchRegex }];
  }

  return Announcement.find(query)
    .populate('postedBy', 'name firstName lastName email avatar role')
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(100);
};

exports.updateAnnouncement = async (id, updates, actor, ip) => {
  if (updates.audience && !updates.targetRoles) {
    if (updates.audience === 'all') updates.targetRoles = [];
    else updates.targetRoles = [updates.audience];
  }

  const announcement = await Announcement.findByIdAndUpdate(id, updates, { new: true })
    .populate('postedBy', 'name firstName lastName email avatar role');
  if (!announcement) throw ApiError.notFound('Announcement not found');

  if (actor) {
    await logAction({
      actor: actor.id || actor._id,
      action: 'announcement.update',
      targetType: 'Announcement',
      targetId: announcement._id,
      metadata: { title: announcement.title },
      ip,
    });
  }
  return announcement;
};

exports.deleteAnnouncement = async (id, actor, ip) => {
  const announcement = await Announcement.findByIdAndDelete(id);
  if (!announcement) throw ApiError.notFound('Announcement not found');

  if (actor) {
    await logAction({
      actor: actor.id || actor._id,
      action: 'announcement.delete',
      targetType: 'Announcement',
      targetId: announcement._id,
      metadata: { title: announcement.title },
      ip,
    });
  }
};

// --- CMS ---

exports.upsertCmsPage = async (payload, actor, ip) => {
  const page = await CmsPage.findOneAndUpdate(
    { slug: payload.slug },
    { ...payload, updatedBy: actor.id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await logAction({
    actor: actor.id,
    action: 'cms_page.upsert',
    targetType: 'CmsPage',
    targetId: page._id,
    metadata: { slug: page.slug },
    ip,
  });

  return page;
};

exports.getCmsPage = async (slug) => {
  const page = await CmsPage.findOne({ slug, isPublished: true });
  if (!page) throw ApiError.notFound('Page not found');
  return page;
};

exports.listCmsPages = async () => {
  return CmsPage.find().sort({ updatedAt: -1 });
};

exports.deleteCmsPage = async (slug, actor, ip) => {
  const page = await CmsPage.findOneAndDelete({ slug });
  if (!page) throw ApiError.notFound('Page not found');

  if (actor) {
    await logAction({
      actor: actor.id,
      action: 'cms_page.delete',
      targetType: 'CmsPage',
      targetId: page._id,
      metadata: { slug },
      ip,
    });
  }
};

// --- Platform Settings ---

exports.getAllSettings = async () => {
  return PlatformSetting.find().sort({ key: 1 });
};

exports.upsertSetting = async ({ key, value, description }, actor, ip) => {
  const setting = await PlatformSetting.findOneAndUpdate(
    { key },
    { value, description, updatedBy: actor.id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await logAction({
    actor: actor.id,
    action: 'setting.upsert',
    targetType: 'PlatformSetting',
    targetId: setting._id,
    metadata: { key, value },
    ip,
  });

  return setting;
};

exports.deleteSetting = async (key, actor, ip) => {
  const setting = await PlatformSetting.findOneAndDelete({ key });
  if (!setting) throw ApiError.notFound('Setting not found');

  if (actor) {
    await logAction({
      actor: actor.id,
      action: 'setting.delete',
      targetType: 'PlatformSetting',
      targetId: setting._id,
      metadata: { key },
      ip,
    });
  }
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

exports.listContentCatalog = async ({ type = 'courses', search = '' } = {}) => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Project = require('../../models/Project');

  const regex = search ? new RegExp(search, 'i') : null;
  const filter = regex ? { $or: [{ title: regex }, { name: regex }] } : {};

  switch (type) {
    case 'colleges':
      return College.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'companies':
      return Company.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'jobs':
      return Job.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'internships':
      return Internship.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'projects':
      return Project.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'courses':
    default:
      return Course.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  }
};

exports.moderateContentItem = async (type, id, { status, isVerified, isFeatured, reason }, actor, ip) => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Project = require('../../models/Project');

  const map = {
    colleges: College,
    companies: Company,
    jobs: Job,
    internships: Internship,
    projects: Project,
    courses: Course,
  };
  const Model = map[type];
  if (!Model) throw ApiError.badRequest(`Unsupported content type "${type}"`);

  const doc = await Model.findById(id);
  if (!doc) throw ApiError.notFound('Content item not found');

  const prev = { status: doc.status, isVerified: doc.isVerified, isFeatured: doc.isFeatured };
  if (status !== undefined) doc.status = status;
  if (typeof isVerified === 'boolean') doc.isVerified = isVerified;
  if (typeof isFeatured === 'boolean') doc.isFeatured = isFeatured;
  await doc.save();

  await logAction({
    actor: actor.id,
    action: `content.moderate.${type}`,
    targetType: type,
    targetId: doc._id,
    metadata: { before: prev, after: { status: doc.status, isVerified: doc.isVerified, isFeatured: doc.isFeatured }, reason },
    ip,
  });

  return doc;
};

exports.getPlatformReports = async () => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const PlacementDrive = require('../../models/PlacementDrive');
  const PlacementOffer = require('../../models/PlacementOffer');

  const [overview, totalCourses, totalJobs, totalInternships, totalDrives, totalOffers] = await Promise.all([
    exports.getPlatformOverview(),
    Course.countDocuments(),
    Job.countDocuments(),
    Internship.countDocuments(),
    PlacementDrive.countDocuments(),
    PlacementOffer.countDocuments(),
  ]);

  return {
    overview,
    modules: {
      totalCourses,
      totalJobs,
      totalInternships,
      totalDrives,
      totalOffers,
    },
    generatedAt: new Date().toISOString(),
  };
};

exports.getAiTriageSummary = async () => {
  const overview = await exports.getPlatformOverview();
  const pendingVerifications =
    (overview.pendingColleges || 0) +
    (overview.pendingCompanies || 0) +
    (overview.pendingMentorApprovals || 0) +
    (overview.pendingTrainers || 0);

  const priorityAlerts = [];
  if (overview.pendingComplaints > 0) {
    priorityAlerts.push(`${overview.pendingComplaints} open complaint(s) require triage.`);
  }
  if (pendingVerifications > 0) {
    priorityAlerts.push(`${pendingVerifications} entity verification(s) awaiting Super Admin decision.`);
  }
  if (priorityAlerts.length === 0) {
    priorityAlerts.push('All verification and complaint queues are currently clear.');
  }

  return {
    pendingVerifications,
    pendingComplaints: overview.pendingComplaints || 0,
    totalUsers: overview.totalUsers || 0,
    recentAuditCount: overview.recentAuditCount || 0,
    priorityAlerts,
    executiveBrief: `Platform governs ${overview.totalUsers || 0} users across ${overview.totalColleges || 0} colleges and ${overview.totalCompanies || 0} companies. ${priorityAlerts.join(' ')} Every action remains human-approved and logged in AuditLog.`,
    generatedAt: new Date().toISOString(),
  };
};

exports.listContentCatalog = async ({ type = 'courses', search = '' } = {}) => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Project = require('../../models/Project');

  const regex = search ? new RegExp(search, 'i') : null;
  const filter = regex ? { $or: [{ title: regex }, { name: regex }] } : {};

  switch (type) {
    case 'colleges':
      return College.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'companies':
      return Company.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'jobs':
      return Job.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'internships':
      return Internship.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'projects':
      return Project.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    case 'courses':
    default:
      return Course.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  }
};

exports.moderateContentItem = async (type, id, { status, isVerified, isFeatured, reason }, actor, ip) => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Project = require('../../models/Project');

  const map = {
    colleges: College,
    companies: Company,
    jobs: Job,
    internships: Internship,
    projects: Project,
    courses: Course,
  };
  const Model = map[type];
  if (!Model) throw ApiError.badRequest(`Unsupported content type "${type}"`);

  const doc = await Model.findById(id);
  if (!doc) throw ApiError.notFound('Content item not found');

  const prev = { status: doc.status, isVerified: doc.isVerified, isFeatured: doc.isFeatured };
  if (status !== undefined) doc.status = status;
  if (typeof isVerified === 'boolean') doc.isVerified = isVerified;
  if (typeof isFeatured === 'boolean') doc.isFeatured = isFeatured;
  await doc.save();

  await logAction({
    actor: actor.id,
    action: `content.moderate.${type}`,
    targetType: type,
    targetId: doc._id,
    metadata: { before: prev, after: { status: doc.status, isVerified: doc.isVerified, isFeatured: doc.isFeatured }, reason },
    ip,
  });

  return doc;
};

exports.getPlatformReports = async () => {
  const Course = require('../../models/Course');
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const PlacementDrive = require('../../models/PlacementDrive');
  const PlacementOffer = require('../../models/PlacementOffer');

  const [overview, totalCourses, totalJobs, totalInternships, totalDrives, totalOffers] = await Promise.all([
    exports.getPlatformOverview(),
    Course.countDocuments(),
    Job.countDocuments(),
    Internship.countDocuments(),
    PlacementDrive.countDocuments(),
    PlacementOffer.countDocuments(),
  ]);

  return {
    overview,
    modules: {
      totalCourses,
      totalJobs,
      totalInternships,
      totalDrives,
      totalOffers,
    },
    generatedAt: new Date().toISOString(),
  };
};

exports.getAiTriageSummary = async () => {
  const overview = await exports.getPlatformOverview();
  const pendingVerifications =
    (overview.pendingColleges || 0) +
    (overview.pendingCompanies || 0) +
    (overview.pendingMentorApprovals || 0) +
    (overview.pendingTrainers || 0);

  const priorityAlerts = [];
  if (overview.pendingComplaints > 0) {
    priorityAlerts.push(`${overview.pendingComplaints} open complaint(s) require triage.`);
  }
  if (pendingVerifications > 0) {
    priorityAlerts.push(`${pendingVerifications} entity verification(s) awaiting Super Admin decision.`);
  }
  if (priorityAlerts.length === 0) {
    priorityAlerts.push('All verification and complaint queues are currently clear.');
  }

  return {
    pendingVerifications,
    pendingComplaints: overview.pendingComplaints || 0,
    totalUsers: overview.totalUsers || 0,
    recentAuditCount: overview.recentAuditCount || 0,
    priorityAlerts,
    executiveBrief: `Platform governs ${overview.totalUsers || 0} users across ${overview.totalColleges || 0} colleges and ${overview.totalCompanies || 0} companies. ${priorityAlerts.join(' ')} Every action remains human-approved and logged in AuditLog.`,
    generatedAt: new Date().toISOString(),
  };
};
