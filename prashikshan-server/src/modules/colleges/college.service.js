const crypto = require('crypto');
const College = require('../../models/College');
const User = require('../../models/User');
const Student = require('../../models/Student');
const Attendance = require('../../models/Attendance');
const Notice = require('../../models/Notice');
const Token = require('../../models/Token');
const ApiError = require('../../shared/ApiError');
const env = require('../../config/env');
const { TOKEN_TYPES } = require('../../utils/constants');
const { generateRawToken, hashToken } = require('../../utils/tokenUtils');
const { sendEmail, resetPasswordEmailTemplate } = require('../../utils/email');

function assertOwnsCollege(actor, collegeId) {
  if (actor.role === 'super_admin') return;
  if (actor.role === 'college_admin' && String(actor.college) === String(collegeId)) return;
  throw ApiError.forbidden('You do not have access to this college');
}

exports.createCollege = async (payload, actor) => {
  const existing = await College.findOne({ code: payload.code.toUpperCase() });
  if (existing) throw ApiError.conflict('A college with this code already exists');

  const college = await College.create({ ...payload, admin: actor.id });

  // Link the creating college_admin to this college
  await User.findByIdAndUpdate(actor.id, { college: college._id });

  return college;
};

exports.getCollege = async (collegeId, actor) => {
  assertOwnsCollege(actor, collegeId);
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');
  return college;
};

exports.updateCollege = async (collegeId, updates, actor) => {
  assertOwnsCollege(actor, collegeId);
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');

  const allowed = ['name', 'university', 'affiliation', 'type', 'address', 'contact', 'accreditation', 'placementCell'];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) college[field] = updates[field];
  });

  await college.save();
  return college;
};

exports.verifyCollege = async (collegeId, actor) => {
  if (actor.role !== 'super_admin') throw ApiError.forbidden('Only a super admin can verify a college');
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');

  college.isVerified = true;
  college.verifiedBy = actor.id;
  college.verifiedAt = new Date();
  await college.save();
  return college;
};

exports.listColleges = async ({ page = 1, limit = 20, search, isVerified }) => {
  const query = {};
  if (isVerified !== undefined) query.isVerified = isVerified === 'true';
  if (search) query.name = new RegExp(search, 'i');

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [colleges, total] = await Promise.all([
    College.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    College.countDocuments(query),
  ]);

  return { colleges, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

// --- Departments ---
exports.addDepartment = async (collegeId, dept, actor) => {
  assertOwnsCollege(actor, collegeId);
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');

  college.departments.push(dept);
  await college.save();
  return college;
};

exports.updateDepartment = async (collegeId, deptId, updates, actor) => {
  assertOwnsCollege(actor, collegeId);
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');

  const dept = college.departments.id(deptId);
  if (!dept) throw ApiError.notFound('Department not found');

  Object.assign(dept, updates);
  await college.save();
  return college;
};

exports.removeDepartment = async (collegeId, deptId, actor) => {
  assertOwnsCollege(actor, collegeId);
  const college = await College.findById(collegeId);
  if (!college) throw ApiError.notFound('College not found');

  college.departments = college.departments.filter((d) => String(d._id) !== deptId);
  await college.save();
  return college;
};

// --- Faculty (Users with role mentor/trainer/placement_officer, scoped to this college) ---
exports.listFaculty = async (collegeId, { role, page = 1, limit = 20 }, actor) => {
  assertOwnsCollege(actor, collegeId);

  const query = { college: collegeId, role: { $in: ['mentor', 'trainer', 'placement_officer'] } };
  if (role) query.role = role;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [faculty, total] = await Promise.all([
    User.find(query).skip((pageNum - 1) * limitNum).limit(limitNum).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  return {
    faculty: faculty.map((u) => u.toSafeObject()),
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  };
};

/**
 * College admin invites a faculty member directly (no self-registration).
 * Creates the account with no password, sends a "set your password" link
 * reusing the existing password-reset token flow.
 */
exports.inviteFaculty = async (collegeId, { email, firstName, lastName, role }, actor) => {
  assertOwnsCollege(actor, collegeId);

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('A user with this email already exists');

  const user = await User.create({
    email,
    firstName,
    lastName,
    role,
    college: collegeId,
    isEmailVerified: true, // invited directly by admin, no self-verification needed
  });

  const rawToken = generateRawToken();
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.PASSWORD_RESET,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h to set password
  });

  const link = `${env.clientUrl}/set-password?token=${rawToken}&uid=${user._id}`;
  await sendEmail({
    to: user.email,
    subject: 'You have been added to Prashikshan',
    html: resetPasswordEmailTemplate(user.firstName, link),
  });

  return user.toSafeObject();
};

exports.removeFacultyMember = async (collegeId, userId, actor) => {
  assertOwnsCollege(actor, collegeId);
  const user = await User.findOne({ _id: userId, college: collegeId });
  if (!user) throw ApiError.notFound('Faculty member not found in this college');

  user.isActive = false;
  await user.save();
  return user.toSafeObject();
};

// --- Attendance ---
exports.markAttendance = async (collegeId, entries, actor) => {
  assertOwnsCollege(actor, collegeId);
  // entries: [{ studentId, date, status, remarks }]
  const ops = entries.map((e) => ({
    updateOne: {
      filter: { student: e.studentId, date: new Date(e.date) },
      update: {
        $set: {
          college: collegeId,
          status: e.status,
          remarks: e.remarks,
          markedBy: actor.id,
        },
      },
      upsert: true,
    },
  }));

  await Attendance.bulkWrite(ops);
  return { markedCount: entries.length };
};

exports.getAttendanceSummary = async (collegeId, { studentId, from, to }, actor) => {
  assertOwnsCollege(actor, collegeId);

  const query = { college: collegeId };
  if (studentId) query.student = studentId;
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = new Date(from);
    if (to) query.date.$lte = new Date(to);
  }

  const records = await Attendance.find(query);
  const total = records.length;
  const present = records.filter((r) => r.status === 'present' || r.status === 'late').length;

  return {
    total,
    present,
    absent: records.filter((r) => r.status === 'absent').length,
    percentage: total > 0 ? Math.round((present / total) * 100) : 0,
    records,
  };
};

// --- Notices ---
exports.createNotice = async (collegeId, payload, actor) => {
  assertOwnsCollege(actor, collegeId);
  const notice = await Notice.create({ ...payload, college: collegeId, postedBy: actor.id });
  return notice;
};

exports.listNotices = async (collegeId, role) => {
  const query = { college: collegeId, targetRoles: role };
  return Notice.find(query).sort({ isPinned: -1, createdAt: -1 }).limit(50);
};

exports.deleteNotice = async (collegeId, noticeId, actor) => {
  assertOwnsCollege(actor, collegeId);
  const notice = await Notice.findOneAndDelete({ _id: noticeId, college: collegeId });
  if (!notice) throw ApiError.notFound('Notice not found');
};

// --- Reports / Analytics ---
exports.getPlacementReport = async (collegeId, actor) => {
  assertOwnsCollege(actor, collegeId);

  const students = await Student.find({ college: collegeId });
  const total = students.length;
  // Placement status will connect to real data once Phase 12/13 modules exist;
  // for now this reports what's derivable from the Student model itself.
  const withResume = students.filter((s) => s.resume?.url).length;
  const avgCgpa = total > 0 ? students.reduce((sum, s) => sum + (s.cgpa || 0), 0) / total : 0;

  const byDepartment = students.reduce((acc, s) => {
    const dept = s.department || 'Unassigned';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});

  return {
    totalStudents: total,
    resumeCompletionRate: total > 0 ? Math.round((withResume / total) * 100) : 0,
    averageCgpa: Math.round(avgCgpa * 100) / 100,
    studentsByDepartment: byDepartment,
  };
};

exports.getDashboardSummary = async (collegeId, actor) => {
  assertOwnsCollege(actor, collegeId);

  const [totalStudents, totalFaculty, college] = await Promise.all([
    Student.countDocuments({ college: collegeId }),
    User.countDocuments({ college: collegeId, role: { $in: ['mentor', 'trainer', 'placement_officer'] } }),
    College.findById(collegeId),
  ]);

  return {
    totalStudents,
    totalFaculty,
    totalDepartments: college?.departments?.length || 0,
    isVerified: college?.isVerified || false,
  };
};