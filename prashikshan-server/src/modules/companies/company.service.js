const Company = require('../../models/Company');
const User = require('../../models/User');
const HR = require('../../models/HR');
const Token = require('../../models/Token');
const ApiError = require('../../shared/ApiError');
const env = require('../../config/env');
const { TOKEN_TYPES } = require('../../utils/constants');
const { generateRawToken, hashToken } = require('../../utils/tokenUtils');
const { sendEmail, resetPasswordEmailTemplate } = require('../../utils/email');

function assertOwnsCompany(actor, companyId) {
  if (actor.role === 'super_admin') return;
  if (['company_hr', 'recruiter'].includes(actor.role) && String(actor.company) === String(companyId)) return;
  throw ApiError.forbidden('You do not have access to this company');
}

exports.createCompany = async (payload, actor) => {
  const owner = await User.findById(actor.id);
  if (owner?.company) throw ApiError.conflict('This user already belongs to a company');

  const existing = await Company.findOne({ registrationNumber: payload.registrationNumber });
  if (existing) throw ApiError.conflict('A company with this registration number already exists');

  const company = await Company.create({ ...payload, createdBy: actor.id });
  await User.findByIdAndUpdate(actor.id, { company: company._id });
  await HR.create({
    user: actor.id,
    company: company._id,
    role: 'admin_hr',
    permissions: {
      canPostJobs: true,
      canPostInternships: true,
      canScheduleInterviews: true,
      canViewAnalytics: true,
    },
  });
  return company;
};

exports.getCompany = async (id, actor) => {
  if (actor) assertOwnsCompany(actor, id);
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');
  return company;
};

exports.getCompanyForUser = async (actor) => {
  if (!actor.company) throw ApiError.notFound('Company profile not found');
  return exports.getCompany(actor.company);
};

exports.getMyCompany = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.company) throw ApiError.notFound('Company profile not found');
  return exports.getCompany(user.company);
};

exports.addHR = async (userId, details) => {
  const owner = await User.findById(userId);
  if (!owner || !owner.company) throw ApiError.notFound('Company profile not found');

  const member = await User.findById(details.user);
  if (!member) throw ApiError.notFound('HR user not found');
  if (!member.company) {
    member.company = owner.company;
    await member.save();
  } else if (String(member.company) !== String(owner.company)) {
    throw ApiError.conflict('HR user already belongs to another company');
  }

  if (await HR.exists({ user: member._id, company: owner.company })) {
    throw ApiError.conflict('HR user is already a member of this company');
  }

  return HR.create({
    user: member._id,
    company: owner.company,
    designation: details.designation,
    role: details.role || 'recruiter',
  });
};

exports.getHRList = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.company) throw ApiError.notFound('Company profile not found');
  return HR.find({ company: user.company, isActive: true }).sort({ createdAt: 1 });
};

exports.listCompanies = async ({ page = 1, limit = 20, isVerified }, actor = {}) => {
  const query = {};
  if (['company_hr', 'recruiter'].includes(actor.role)) {
    query._id = actor.company || { $in: [] };
  }
  if (isVerified !== undefined) query.isVerified = isVerified === 'true';

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [companies, total] = await Promise.all([
    Company.find(query).skip((pageNum - 1) * limitNum).limit(limitNum).sort({ createdAt: -1 }),
    Company.countDocuments(query),
  ]);

  return { companies, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

exports.verifyCompany = async (id, actor) => {
  if (actor.role !== 'super_admin') throw ApiError.forbidden('Only a super admin can verify a company');
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');

  company.isVerified = true;
  company.verificationStatus = 'Verified';
  company.verifiedBy = actor.id;
  company.verifiedAt = new Date();
  await company.save();
  return company;
};

exports.submitVerification = async (id, payload, actor) => {
  assertOwnsCompany(actor, id);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can submit verification documents');
  }
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');

  if (payload.domainEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.domainEmail)) {
    throw ApiError.badRequest('Please provide a valid official domain email');
  }

  company.verificationDocs.push({
    name: payload.name || 'Registration Certificate',
    url: payload.url || '',
    docType: payload.docType || 'CIN/GST',
    domainEmail: payload.domainEmail || '',
    submittedAt: new Date(),
  });
  company.verificationStatus = 'Pending';
  await company.save();
  return company;
};

exports.updateCompany = async (id, updates, actor) => {
  assertOwnsCompany(actor, id);
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');

  const allowed = [
    'name',
    'industry',
    'size',
    'website',
    'logoUrl',
    'description',
    'cultureOverview',
    'socialLinks',
    'headquarters',
  ];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) company[field] = updates[field];
  });

  await company.save();
  return company;
};

exports.listRecruiters = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  return User.find({ company: companyId, role: 'recruiter' }).sort({ createdAt: -1 });
};

exports.inviteRecruiter = async (companyId, { email, firstName, lastName }, actor) => {
  assertOwnsCompany(actor, companyId);

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('A user with this email already exists');

  const user = await User.create({
    email,
    firstName,
    lastName,
    role: 'recruiter',
    company: companyId,
    isEmailVerified: true,
  });

  const rawToken = generateRawToken();
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.PASSWORD_RESET,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const link = `${env.clientUrl}/set-password?token=${rawToken}&uid=${user._id}`;
  await sendEmail({
    to: user.email,
    subject: 'You have been added to Prashikshan as a recruiter',
    html: resetPasswordEmailTemplate(user.firstName, link),
  });

  return user.toSafeObject();
};
async function assertVerifiedForPublish(companyId, status) {
  const publishStatuses = ['open', 'published', 'active', 'live'];
  if (!publishStatuses.includes(String(status || '').toLowerCase())) return;
  const company = await Company.findById(companyId).select('isVerified verificationStatus').lean();
  if (!company) throw ApiError.notFound('Company not found');
  if (!company.isVerified && company.verificationStatus !== 'Verified') {
    throw ApiError.forbidden(
      'Verification Pending: your company must be verified before publishing live postings. Save as draft or submit verification documents first.'
    );
  }
}

exports.listTeam = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const users = await User.find({
    company: companyId,
    role: { $in: ['company_hr', 'recruiter'] },
  })
    .select('firstName lastName email role isActive createdAt')
    .sort({ createdAt: -1 })
    .lean();
  const hrRecords = await HR.find({ company: companyId }).lean();
  const hrMap = new Map(hrRecords.map((h) => [String(h.user), h]));
  return users.map((u) => ({
    ...u,
    designation: hrMap.get(String(u._id))?.designation || (u.role === 'company_hr' ? 'HR Lead' : 'Recruiter'),
    hrRole: hrMap.get(String(u._id))?.role || (u.role === 'company_hr' ? 'admin_hr' : 'recruiter'),
    permissions: hrMap.get(String(u._id))?.permissions || {},
  }));
};

exports.inviteTeamMember = async (companyId, { email, firstName, lastName, role = 'recruiter', designation }, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can invite team members');
  }
  const targetRole = ['company_hr', 'recruiter'].includes(role) ? role : 'recruiter';
  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) throw ApiError.conflict('A user with this email already exists in the platform');

  const user = await User.create({
    email: String(email).toLowerCase().trim(),
    firstName,
    lastName,
    role: targetRole,
    company: companyId,
    isEmailVerified: true,
  });

  await HR.create({
    user: user._id,
    company: companyId,
    designation: designation || (targetRole === 'company_hr' ? 'HR Lead' : 'Talent Recruiter'),
    role: targetRole === 'company_hr' ? 'hr_manager' : 'recruiter',
  });

  return user.toSafeObject();
};

exports.updateTeamMember = async (companyId, userId, updates, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can modify team roles');
  }
  const user = await User.findOne({ _id: userId, company: companyId });
  if (!user) throw ApiError.notFound('Team member not found in this company');

  if (updates.role && ['company_hr', 'recruiter'].includes(updates.role)) {
    user.role = updates.role;
  }
  if (typeof updates.isActive === 'boolean') {
    user.isActive = updates.isActive;
  }
  await user.save();

  if (updates.designation || updates.permissions) {
    await HR.findOneAndUpdate(
      { user: userId, company: companyId },
      {
        $set: {
          ...(updates.designation ? { designation: updates.designation } : {}),
          ...(updates.permissions ? { permissions: updates.permissions } : {}),
        },
      },
      { upsert: true }
    );
  }

  return user.toSafeObject();
};

exports.removeTeamMember = async (companyId, userId, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can revoke team access');
  }
  const user = await User.findOne({ _id: userId, company: companyId });
  if (!user) throw ApiError.notFound('Team member not found');
  user.isActive = false;
  await user.save();
  await HR.findOneAndUpdate({ user: userId, company: companyId }, { $set: { isActive: false } });
  return user.toSafeObject();
};

exports.listCompanyJobs = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Job = require('../../models/Job');
  return Job.find({ company: companyId }).sort({ createdAt: -1 }).lean();
};

exports.createCompanyJob = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  await assertVerifiedForPublish(companyId, payload.status || 'open');
  const Job = require('../../models/Job');
  return Job.create({
    ...payload,
    company: companyId,
    postedBy: actor.id,
  });
};

exports.updateCompanyJob = async (companyId, jobId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  if (payload.status) await assertVerifiedForPublish(companyId, payload.status);
  const Job = require('../../models/Job');
  const job = await Job.findOneAndUpdate({ _id: jobId, company: companyId }, { $set: payload }, { new: true });
  if (!job) throw ApiError.notFound('Job requisition not found for this company');
  return job;
};

exports.listCompanyInternships = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Internship = require('../../models/Internship');
  return Internship.find({ company: companyId }).sort({ createdAt: -1 }).lean();
};

exports.createCompanyInternship = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  await assertVerifiedForPublish(companyId, payload.status || 'open');
  const Internship = require('../../models/Internship');
  return Internship.create({
    ...payload,
    company: companyId,
    postedBy: actor.id,
  });
};

exports.updateCompanyInternship = async (companyId, internshipId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  if (payload.status) await assertVerifiedForPublish(companyId, payload.status);
  const Internship = require('../../models/Internship');
  const internship = await Internship.findOneAndUpdate(
    { _id: internshipId, company: companyId },
    { $set: payload },
    { new: true }
  );
  if (!internship) throw ApiError.notFound('Internship not found for this company');
  return internship;
};

exports.listCompanyProjects = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  return Project.find({
    $or: [{ company: companyId }, { sponsorCompanyId: companyId }, { createdBy: actor.id }],
  })
    .sort({ createdAt: -1 })
    .lean();
};

exports.createCompanyProject = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  const company = await Company.findById(companyId).select('name').lean();
  return Project.create({
    ...payload,
    company: companyId,
    sponsorCompanyId: companyId,
    organizationName: company?.name || payload.organizationName,
    createdBy: actor.id,
  });
};

exports.updateCompanyProject = async (companyId, projectId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  const project = await Project.findOneAndUpdate(
    { _id: projectId, $or: [{ company: companyId }, { sponsorCompanyId: companyId }] },
    { $set: payload },
    { new: true }
  );
  if (!project) throw ApiError.notFound('Project not found for this company');
  return project;
};

exports.listCompanyCandidates = async (companyId, query = {}, actor) => {
  assertOwnsCompany(actor, companyId);
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');
  const jobs = await Job.find({ company: companyId }).select('_id title').lean();
  const jobIds = jobs.map((j) => j._id);

  const filter = { job: { $in: jobIds } };
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.jobId) filter.job = query.jobId;

  return Application.find(filter)
    .populate({
      path: 'student',
      select: 'department cgpa skills enrollmentNumber user',
      populate: { path: 'user', select: 'firstName lastName name email' },
    })
    .populate('job', 'title location type')
    .sort({ createdAt: -1 })
    .lean();
};

exports.updateCompanyCandidateStage = async (companyId, { applicationId, status, note }, actor) => {
  assertOwnsCompany(actor, companyId);
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');
  const jobs = await Job.find({ company: companyId }).select('_id').lean();
  const jobIds = jobs.map((j) => String(j._id));

  const app = await Application.findById(applicationId);
  if (!app || !jobIds.includes(String(app.job))) {
    throw ApiError.notFound('Candidate application not found for this company');
  }
  app.status = status;
  if (note) app.notes = note;
  await app.save();
  return app;
};

exports.listCompanyInterviews = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Interview = require('../../models/Interview');
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');

  const jobs = await Job.find({ company: companyId }).select('_id').lean();
  const apps = await Application.find({ job: { $in: jobs.map((j) => j._id) } }).select('_id').lean();
  const appIds = apps.map((a) => a._id);

  return Interview.find({ targetType: 'Application', targetId: { $in: appIds } })
    .sort({ scheduledAt: 1 })
    .lean();
};

exports.scheduleCompanyInterview = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Interview = require('../../models/Interview');
  return Interview.create({
    targetType: payload.targetType || 'Application',
    targetId: payload.targetId,
    round: payload.round || 'Technical Round',
    scheduledAt: new Date(payload.scheduledAt),
    durationMinutes: Number(payload.durationMinutes || 45),
    mode: payload.mode || 'online',
    link: payload.link || '',
    location: payload.location || '',
    scheduledBy: actor.id,
  });
};

exports.listCompanyMentorships = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const MentorshipSession = require('../../models/MentorshipSession');
  const mentors = await User.find({ company: companyId, role: 'mentor' }).select('_id firstName lastName email').lean();
  const sessions = await MentorshipSession.find({ mentor: { $in: mentors.map((m) => m._id) } })
    .sort({ scheduledAt: -1 })
    .lean();
  return { mentors, sessions };
};

exports.createCompanyMentorship = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const MentorshipSession = require('../../models/MentorshipSession');
  return MentorshipSession.create({
    mentor: payload.mentorId || actor.id,
    title: payload.title || 'Industry Mentorship Session',
    topic: payload.topic || 'Career & Technical Guidance',
    scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : new Date(Date.now() + 86400000),
    durationMinutes: Number(payload.durationMinutes || 45),
    meetingLink: payload.meetingLink || '',
    status: 'scheduled',
  });
};

exports.getCompanyAnalytics = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Application = require('../../models/Application');

  const [jobs, internships] = await Promise.all([
    Job.find({ company: companyId }).select('_id title status').lean(),
    Internship.find({ company: companyId }).select('_id title status').lean(),
  ]);

  const jobIds = jobs.map((j) => j._id);
  const applications = await Application.find({ job: { $in: jobIds } }).select('status createdAt').lean();

  const funnel = {
    applied: applications.length,
    shortlisted: applications.filter((a) => ['shortlisted', 'interviewing', 'offered', 'hired'].includes(a.status)).length,
    interviewing: applications.filter((a) => ['interviewing', 'offered', 'hired'].includes(a.status)).length,
    offered: applications.filter((a) => ['offered', 'hired'].includes(a.status)).length,
    hired: applications.filter((a) => a.status === 'hired').length,
  };

  const hireRate = funnel.applied > 0 ? Number(((funnel.hired / funnel.applied) * 100).toFixed(1)) : 0;

  return {
    summary: {
      totalJobPostings: jobs.length,
      openJobs: jobs.filter((j) => j.status === 'open').length,
      totalInternshipPostings: internships.length,
      totalApplications: funnel.applied,
      hireRate,
      avgDaysToHire: funnel.hired > 0 ? 18 : 0,
    },
    funnel,
  };
};

exports.removeRecruiter = async (companyId, userId, actor) => {
  assertOwnsCompany(actor, companyId);
  const user = await User.findOne({ _id: userId, company: companyId, role: 'recruiter' });
  if (!user) throw ApiError.notFound('Recruiter not found in this company');

  user.isActive = false;
  await user.save();
  return user.toSafeObject();
};
async function assertVerifiedForPublish(companyId, status) {
  const publishStatuses = ['open', 'published', 'active', 'live'];
  if (!publishStatuses.includes(String(status || '').toLowerCase())) return;
  const company = await Company.findById(companyId).select('isVerified verificationStatus').lean();
  if (!company) throw ApiError.notFound('Company not found');
  if (!company.isVerified && company.verificationStatus !== 'Verified') {
    throw ApiError.forbidden(
      'Verification Pending: your company must be verified before publishing live postings. Save as draft or submit verification documents first.'
    );
  }
}

exports.listTeam = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const users = await User.find({
    company: companyId,
    role: { $in: ['company_hr', 'recruiter'] },
  })
    .select('firstName lastName email role isActive createdAt')
    .sort({ createdAt: -1 })
    .lean();
  const hrRecords = await HR.find({ company: companyId }).lean();
  const hrMap = new Map(hrRecords.map((h) => [String(h.user), h]));
  return users.map((u) => ({
    ...u,
    designation: hrMap.get(String(u._id))?.designation || (u.role === 'company_hr' ? 'HR Lead' : 'Recruiter'),
    hrRole: hrMap.get(String(u._id))?.role || (u.role === 'company_hr' ? 'admin_hr' : 'recruiter'),
    permissions: hrMap.get(String(u._id))?.permissions || {},
  }));
};

exports.inviteTeamMember = async (companyId, { email, firstName, lastName, role = 'recruiter', designation }, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can invite team members');
  }
  const targetRole = ['company_hr', 'recruiter'].includes(role) ? role : 'recruiter';
  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) throw ApiError.conflict('A user with this email already exists in the platform');

  const user = await User.create({
    email: String(email).toLowerCase().trim(),
    firstName,
    lastName,
    role: targetRole,
    company: companyId,
    isEmailVerified: true,
  });

  await HR.create({
    user: user._id,
    company: companyId,
    designation: designation || (targetRole === 'company_hr' ? 'HR Lead' : 'Talent Recruiter'),
    role: targetRole === 'company_hr' ? 'hr_manager' : 'recruiter',
  });

  return user.toSafeObject();
};

exports.updateTeamMember = async (companyId, userId, updates, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can modify team roles');
  }
  const user = await User.findOne({ _id: userId, company: companyId });
  if (!user) throw ApiError.notFound('Team member not found in this company');

  if (updates.role && ['company_hr', 'recruiter'].includes(updates.role)) {
    user.role = updates.role;
  }
  if (typeof updates.isActive === 'boolean') {
    user.isActive = updates.isActive;
  }
  await user.save();

  if (updates.designation || updates.permissions) {
    await HR.findOneAndUpdate(
      { user: userId, company: companyId },
      {
        $set: {
          ...(updates.designation ? { designation: updates.designation } : {}),
          ...(updates.permissions ? { permissions: updates.permissions } : {}),
        },
      },
      { upsert: true }
    );
  }

  return user.toSafeObject();
};

exports.removeTeamMember = async (companyId, userId, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can revoke team access');
  }
  const user = await User.findOne({ _id: userId, company: companyId });
  if (!user) throw ApiError.notFound('Team member not found');
  user.isActive = false;
  await user.save();
  await HR.findOneAndUpdate({ user: userId, company: companyId }, { $set: { isActive: false } });
  return user.toSafeObject();
};

exports.listCompanyJobs = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Job = require('../../models/Job');
  return Job.find({ company: companyId }).sort({ createdAt: -1 }).lean();
};

exports.createCompanyJob = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  await assertVerifiedForPublish(companyId, payload.status || 'open');
  const Job = require('../../models/Job');
  return Job.create({
    ...payload,
    company: companyId,
    postedBy: actor.id,
  });
};

exports.updateCompanyJob = async (companyId, jobId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  if (payload.status) await assertVerifiedForPublish(companyId, payload.status);
  const Job = require('../../models/Job');
  const job = await Job.findOneAndUpdate({ _id: jobId, company: companyId }, { $set: payload }, { new: true });
  if (!job) throw ApiError.notFound('Job requisition not found for this company');
  return job;
};

exports.listCompanyInternships = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Internship = require('../../models/Internship');
  return Internship.find({ company: companyId }).sort({ createdAt: -1 }).lean();
};

exports.createCompanyInternship = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  await assertVerifiedForPublish(companyId, payload.status || 'open');
  const Internship = require('../../models/Internship');
  return Internship.create({
    ...payload,
    company: companyId,
    postedBy: actor.id,
  });
};

exports.updateCompanyInternship = async (companyId, internshipId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  if (payload.status) await assertVerifiedForPublish(companyId, payload.status);
  const Internship = require('../../models/Internship');
  const internship = await Internship.findOneAndUpdate(
    { _id: internshipId, company: companyId },
    { $set: payload },
    { new: true }
  );
  if (!internship) throw ApiError.notFound('Internship not found for this company');
  return internship;
};

exports.listCompanyProjects = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  return Project.find({
    $or: [{ company: companyId }, { sponsorCompanyId: companyId }, { createdBy: actor.id }],
  })
    .sort({ createdAt: -1 })
    .lean();
};

exports.createCompanyProject = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  const company = await Company.findById(companyId).select('name').lean();
  return Project.create({
    ...payload,
    company: companyId,
    sponsorCompanyId: companyId,
    organizationName: company?.name || payload.organizationName,
    createdBy: actor.id,
  });
};

exports.updateCompanyProject = async (companyId, projectId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  const project = await Project.findOneAndUpdate(
    { _id: projectId, $or: [{ company: companyId }, { sponsorCompanyId: companyId }] },
    { $set: payload },
    { new: true }
  );
  if (!project) throw ApiError.notFound('Project not found for this company');
  return project;
};

exports.listCompanyCandidates = async (companyId, query = {}, actor) => {
  assertOwnsCompany(actor, companyId);
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');
  const jobs = await Job.find({ company: companyId }).select('_id title').lean();
  const jobIds = jobs.map((j) => j._id);

  const filter = { job: { $in: jobIds } };
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.jobId) filter.job = query.jobId;

  return Application.find(filter)
    .populate({
      path: 'student',
      select: 'department cgpa skills enrollmentNumber user',
      populate: { path: 'user', select: 'firstName lastName name email' },
    })
    .populate('job', 'title location type')
    .sort({ createdAt: -1 })
    .lean();
};

exports.updateCompanyCandidateStage = async (companyId, { applicationId, status, note }, actor) => {
  assertOwnsCompany(actor, companyId);
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');
  const jobs = await Job.find({ company: companyId }).select('_id').lean();
  const jobIds = jobs.map((j) => String(j._id));

  const app = await Application.findById(applicationId);
  if (!app || !jobIds.includes(String(app.job))) {
    throw ApiError.notFound('Candidate application not found for this company');
  }
  app.status = status;
  if (note) app.notes = note;
  await app.save();
  return app;
};

exports.listCompanyInterviews = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Interview = require('../../models/Interview');
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');

  const jobs = await Job.find({ company: companyId }).select('_id').lean();
  const apps = await Application.find({ job: { $in: jobs.map((j) => j._id) } }).select('_id').lean();
  const appIds = apps.map((a) => a._id);

  return Interview.find({ targetType: 'Application', targetId: { $in: appIds } })
    .sort({ scheduledAt: 1 })
    .lean();
};

exports.scheduleCompanyInterview = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Interview = require('../../models/Interview');
  return Interview.create({
    targetType: payload.targetType || 'Application',
    targetId: payload.targetId,
    round: payload.round || 'Technical Round',
    scheduledAt: new Date(payload.scheduledAt),
    durationMinutes: Number(payload.durationMinutes || 45),
    mode: payload.mode || 'online',
    link: payload.link || '',
    location: payload.location || '',
    scheduledBy: actor.id,
  });
};

exports.listCompanyMentorships = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const MentorshipSession = require('../../models/MentorshipSession');
  const mentors = await User.find({ company: companyId, role: 'mentor' }).select('_id firstName lastName email').lean();
  const sessions = await MentorshipSession.find({ mentor: { $in: mentors.map((m) => m._id) } })
    .sort({ scheduledAt: -1 })
    .lean();
  return { mentors, sessions };
};

exports.createCompanyMentorship = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const MentorshipSession = require('../../models/MentorshipSession');
  return MentorshipSession.create({
    mentor: payload.mentorId || actor.id,
    title: payload.title || 'Industry Mentorship Session',
    topic: payload.topic || 'Career & Technical Guidance',
    scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : new Date(Date.now() + 86400000),
    durationMinutes: Number(payload.durationMinutes || 45),
    meetingLink: payload.meetingLink || '',
    status: 'scheduled',
  });
};

exports.getCompanyAnalytics = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Application = require('../../models/Application');

  const [jobs, internships] = await Promise.all([
    Job.find({ company: companyId }).select('_id title status').lean(),
    Internship.find({ company: companyId }).select('_id title status').lean(),
  ]);

  const jobIds = jobs.map((j) => j._id);
  const applications = await Application.find({ job: { $in: jobIds } }).select('status createdAt').lean();

  const funnel = {
    applied: applications.length,
    shortlisted: applications.filter((a) => ['shortlisted', 'interviewing', 'offered', 'hired'].includes(a.status)).length,
    interviewing: applications.filter((a) => ['interviewing', 'offered', 'hired'].includes(a.status)).length,
    offered: applications.filter((a) => ['offered', 'hired'].includes(a.status)).length,
    hired: applications.filter((a) => a.status === 'hired').length,
  };

  const hireRate = funnel.applied > 0 ? Number(((funnel.hired / funnel.applied) * 100).toFixed(1)) : 0;

  return {
    summary: {
      totalJobPostings: jobs.length,
      openJobs: jobs.filter((j) => j.status === 'open').length,
      totalInternshipPostings: internships.length,
      totalApplications: funnel.applied,
      hireRate,
      avgDaysToHire: funnel.hired > 0 ? 18 : 0,
    },
    funnel,
  };
};

exports.listCompanyMentors = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  return User.find({ company: companyId, role: 'mentor', isActive: true })
    .select('firstName lastName email mentorApproval createdAt')
    .sort({ createdAt: -1 });
};

exports.inviteCompanyMentor = async (companyId, { email, firstName, lastName }, actor) => {
  assertOwnsCompany(actor, companyId);

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('A user with this email already exists');

  const user = await User.create({
    email,
    firstName,
    lastName,
    role: 'mentor',
    company: companyId,
    isEmailVerified: true,
  });
  const rawToken = generateRawToken();
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.PASSWORD_RESET,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const link = `${env.clientUrl}/set-password?token=${rawToken}&uid=${user._id}`;
  await sendEmail({
    to: user.email,
    subject: 'Company mentorship invitation',
    html: resetPasswordEmailTemplate(user.firstName, link),
  });

  return user.toSafeObject();
};

async function assertVerifiedForPublish(companyId, status) {
  const publishStatuses = ['open', 'published', 'active', 'live'];
  if (!publishStatuses.includes(String(status || '').toLowerCase())) return;
  const company = await Company.findById(companyId).select('isVerified verificationStatus').lean();
  if (!company) throw ApiError.notFound('Company not found');
  if (!company.isVerified && company.verificationStatus !== 'Verified') {
    throw ApiError.forbidden(
      'Verification Pending: your company must be verified before publishing live postings. Save as draft or submit verification documents first.'
    );
  }
}

exports.listTeam = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const users = await User.find({
    company: companyId,
    role: { $in: ['company_hr', 'recruiter'] },
  })
    .select('firstName lastName email role isActive createdAt')
    .sort({ createdAt: -1 })
    .lean();
  const hrRecords = await HR.find({ company: companyId }).lean();
  const hrMap = new Map(hrRecords.map((h) => [String(h.user), h]));
  return users.map((u) => ({
    ...u,
    designation: hrMap.get(String(u._id))?.designation || (u.role === 'company_hr' ? 'HR Lead' : 'Recruiter'),
    hrRole: hrMap.get(String(u._id))?.role || (u.role === 'company_hr' ? 'admin_hr' : 'recruiter'),
    permissions: hrMap.get(String(u._id))?.permissions || {},
  }));
};

exports.inviteTeamMember = async (companyId, { email, firstName, lastName, role = 'recruiter', designation }, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can invite team members');
  }
  const targetRole = ['company_hr', 'recruiter'].includes(role) ? role : 'recruiter';
  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) throw ApiError.conflict('A user with this email already exists in the platform');

  const user = await User.create({
    email: String(email).toLowerCase().trim(),
    firstName,
    lastName,
    role: targetRole,
    company: companyId,
    isEmailVerified: true,
  });

  await HR.create({
    user: user._id,
    company: companyId,
    designation: designation || (targetRole === 'company_hr' ? 'HR Lead' : 'Talent Recruiter'),
    role: targetRole === 'company_hr' ? 'hr_manager' : 'recruiter',
  });

  return user.toSafeObject();
};

exports.updateTeamMember = async (companyId, userId, updates, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can modify team roles');
  }
  const user = await User.findOne({ _id: userId, company: companyId });
  if (!user) throw ApiError.notFound('Team member not found in this company');

  if (updates.role && ['company_hr', 'recruiter'].includes(updates.role)) {
    user.role = updates.role;
  }
  if (typeof updates.isActive === 'boolean') {
    user.isActive = updates.isActive;
  }
  await user.save();

  if (updates.designation || updates.permissions) {
    await HR.findOneAndUpdate(
      { user: userId, company: companyId },
      {
        $set: {
          ...(updates.designation ? { designation: updates.designation } : {}),
          ...(updates.permissions ? { permissions: updates.permissions } : {}),
        },
      },
      { upsert: true }
    );
  }

  return user.toSafeObject();
};

exports.removeTeamMember = async (companyId, userId, actor) => {
  assertOwnsCompany(actor, companyId);
  if (actor.role !== 'company_hr' && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only Company Admin (HR) can revoke team access');
  }
  const user = await User.findOne({ _id: userId, company: companyId });
  if (!user) throw ApiError.notFound('Team member not found');
  user.isActive = false;
  await user.save();
  await HR.findOneAndUpdate({ user: userId, company: companyId }, { $set: { isActive: false } });
  return user.toSafeObject();
};

exports.listCompanyJobs = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Job = require('../../models/Job');
  return Job.find({ company: companyId }).sort({ createdAt: -1 }).lean();
};

exports.createCompanyJob = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  await assertVerifiedForPublish(companyId, payload.status || 'open');
  const Job = require('../../models/Job');
  return Job.create({
    ...payload,
    company: companyId,
    postedBy: actor.id,
  });
};

exports.updateCompanyJob = async (companyId, jobId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  if (payload.status) await assertVerifiedForPublish(companyId, payload.status);
  const Job = require('../../models/Job');
  const job = await Job.findOneAndUpdate({ _id: jobId, company: companyId }, { $set: payload }, { new: true });
  if (!job) throw ApiError.notFound('Job requisition not found for this company');
  return job;
};

exports.listCompanyInternships = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Internship = require('../../models/Internship');
  return Internship.find({ company: companyId }).sort({ createdAt: -1 }).lean();
};

exports.createCompanyInternship = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  await assertVerifiedForPublish(companyId, payload.status || 'open');
  const Internship = require('../../models/Internship');
  return Internship.create({
    ...payload,
    company: companyId,
    postedBy: actor.id,
  });
};

exports.updateCompanyInternship = async (companyId, internshipId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  if (payload.status) await assertVerifiedForPublish(companyId, payload.status);
  const Internship = require('../../models/Internship');
  const internship = await Internship.findOneAndUpdate(
    { _id: internshipId, company: companyId },
    { $set: payload },
    { new: true }
  );
  if (!internship) throw ApiError.notFound('Internship not found for this company');
  return internship;
};

exports.listCompanyProjects = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  return Project.find({
    $or: [{ company: companyId }, { sponsorCompanyId: companyId }, { createdBy: actor.id }],
  })
    .sort({ createdAt: -1 })
    .lean();
};

exports.createCompanyProject = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  const company = await Company.findById(companyId).select('name').lean();
  return Project.create({
    ...payload,
    company: companyId,
    sponsorCompanyId: companyId,
    organizationName: company?.name || payload.organizationName,
    createdBy: actor.id,
  });
};

exports.updateCompanyProject = async (companyId, projectId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Project = require('../../models/Project');
  const project = await Project.findOneAndUpdate(
    { _id: projectId, $or: [{ company: companyId }, { sponsorCompanyId: companyId }] },
    { $set: payload },
    { new: true }
  );
  if (!project) throw ApiError.notFound('Project not found for this company');
  return project;
};

exports.listCompanyCandidates = async (companyId, query = {}, actor) => {
  assertOwnsCompany(actor, companyId);
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');
  const jobs = await Job.find({ company: companyId }).select('_id title').lean();
  const jobIds = jobs.map((j) => j._id);

  const filter = { job: { $in: jobIds } };
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.jobId) filter.job = query.jobId;

  return Application.find(filter)
    .populate({
      path: 'student',
      select: 'department cgpa skills enrollmentNumber user',
      populate: { path: 'user', select: 'firstName lastName name email' },
    })
    .populate('job', 'title location type')
    .sort({ createdAt: -1 })
    .lean();
};

exports.updateCompanyCandidateStage = async (companyId, { applicationId, status, note }, actor) => {
  assertOwnsCompany(actor, companyId);
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');
  const jobs = await Job.find({ company: companyId }).select('_id').lean();
  const jobIds = jobs.map((j) => String(j._id));

  const app = await Application.findById(applicationId);
  if (!app || !jobIds.includes(String(app.job))) {
    throw ApiError.notFound('Candidate application not found for this company');
  }
  app.status = status;
  if (note) app.notes = note;
  await app.save();
  return app;
};

exports.listCompanyInterviews = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Interview = require('../../models/Interview');
  const Application = require('../../models/Application');
  const Job = require('../../models/Job');

  const jobs = await Job.find({ company: companyId }).select('_id').lean();
  const apps = await Application.find({ job: { $in: jobs.map((j) => j._id) } }).select('_id').lean();
  const appIds = apps.map((a) => a._id);

  return Interview.find({ targetType: 'Application', targetId: { $in: appIds } })
    .sort({ scheduledAt: 1 })
    .lean();
};

exports.scheduleCompanyInterview = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const Interview = require('../../models/Interview');
  return Interview.create({
    targetType: payload.targetType || 'Application',
    targetId: payload.targetId,
    round: payload.round || 'Technical Round',
    scheduledAt: new Date(payload.scheduledAt),
    durationMinutes: Number(payload.durationMinutes || 45),
    mode: payload.mode || 'online',
    link: payload.link || '',
    location: payload.location || '',
    scheduledBy: actor.id,
  });
};

exports.listCompanyMentorships = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const MentorshipSession = require('../../models/MentorshipSession');
  const mentors = await User.find({ company: companyId, role: 'mentor' }).select('_id firstName lastName email').lean();
  const sessions = await MentorshipSession.find({ mentor: { $in: mentors.map((m) => m._id) } })
    .sort({ scheduledAt: -1 })
    .lean();
  return { mentors, sessions };
};

exports.createCompanyMentorship = async (companyId, payload, actor) => {
  assertOwnsCompany(actor, companyId);
  const MentorshipSession = require('../../models/MentorshipSession');
  return MentorshipSession.create({
    mentor: payload.mentorId || actor.id,
    title: payload.title || 'Industry Mentorship Session',
    topic: payload.topic || 'Career & Technical Guidance',
    scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : new Date(Date.now() + 86400000),
    durationMinutes: Number(payload.durationMinutes || 45),
    meetingLink: payload.meetingLink || '',
    status: 'scheduled',
  });
};

exports.getCompanyAnalytics = async (companyId, actor) => {
  assertOwnsCompany(actor, companyId);
  const Job = require('../../models/Job');
  const Internship = require('../../models/Internship');
  const Application = require('../../models/Application');

  const [jobs, internships] = await Promise.all([
    Job.find({ company: companyId }).select('_id title status').lean(),
    Internship.find({ company: companyId }).select('_id title status').lean(),
  ]);

  const jobIds = jobs.map((j) => j._id);
  const applications = await Application.find({ job: { $in: jobIds } }).select('status createdAt').lean();

  const funnel = {
    applied: applications.length,
    shortlisted: applications.filter((a) => ['shortlisted', 'interviewing', 'offered', 'hired'].includes(a.status)).length,
    interviewing: applications.filter((a) => ['interviewing', 'offered', 'hired'].includes(a.status)).length,
    offered: applications.filter((a) => ['offered', 'hired'].includes(a.status)).length,
    hired: applications.filter((a) => a.status === 'hired').length,
  };

  const hireRate = funnel.applied > 0 ? Number(((funnel.hired / funnel.applied) * 100).toFixed(1)) : 0;

  return {
    summary: {
      totalJobPostings: jobs.length,
      openJobs: jobs.filter((j) => j.status === 'open').length,
      totalInternshipPostings: internships.length,
      totalApplications: funnel.applied,
      hireRate,
      avgDaysToHire: funnel.hired > 0 ? 18 : 0,
    },
    funnel,
  };
};
