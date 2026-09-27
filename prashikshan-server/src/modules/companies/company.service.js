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
  if (actor.role === 'company_hr' && String(actor.company) === String(companyId)) return;
  throw ApiError.forbidden('You do not have access to this company');
}

exports.createCompany = async (payload, actor) => {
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

exports.getCompany = async (id) => {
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

exports.listCompanies = async ({ page = 1, limit = 20, isVerified }) => {
  const query = {};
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
  company.verifiedBy = actor.id;
  company.verifiedAt = new Date();
  await company.save();
  return company;
};

exports.updateCompany = async (id, updates, actor) => {
  assertOwnsCompany(actor, id);
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');

  const allowed = ['name', 'industry', 'size', 'website', 'description', 'headquarters'];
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

exports.removeRecruiter = async (companyId, userId, actor) => {
  assertOwnsCompany(actor, companyId);
  const user = await User.findOne({ _id: userId, company: companyId, role: 'recruiter' });
  if (!user) throw ApiError.notFound('Recruiter not found in this company');

  user.isActive = false;
  await user.save();
  return user.toSafeObject();
};
