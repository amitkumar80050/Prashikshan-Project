const mongoose = require('mongoose');
const User = require('../../src/models/User');
const Student = require('../../src/models/Student');
const Company = require('../../src/models/Company');
const HR = require('../../src/models/HR');

let counter = 0;
const uniqueEmail = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}_${++counter}@test.com`;
const uniqueRegNumber = () => `REG-${Date.now()}-${++counter}`;

exports.createUser = async (overrides = {}) => {
  const plainPassword = overrides.password || 'Password123!';
  const user = await User.create({
    firstName: 'Test',
    lastName: 'User',
    email: uniqueEmail('user'),
    role: 'student',
    isEmailVerified: true,
    ...overrides,
    password: plainPassword,
  });
  return { user, plainPassword };
};

exports.createStudent = async (userOverrides = {}, studentOverrides = {}) => {
  const { user } = await exports.createUser({ role: 'student', ...userOverrides });
  const student = await Student.create({
    user: user._id,
    branch: 'CSE',
    cgpa: 8.5,
    passingYear: 2026,
    skills: [{ name: 'javascript' }, { name: 'react' }],
    ...studentOverrides,
  });
  return { user, student };
};

// Creates a company_hr user + Company + an admin_hr HR record — mirrors what
// companyService.createCompany does in production now.
exports.createCompanyWithHR = async (userOverrides = {}, companyOverrides = {}) => {
  const { user } = await exports.createUser({ role: 'company_hr', ...userOverrides });

  const company = await Company.create({
    name: 'Test Corp',
    registrationNumber: uniqueRegNumber(),
    industry: 'Software',
    createdBy: user._id,
    ...companyOverrides,
  });

  user.company = company._id;
  await user.save();

  const hr = await HR.create({
    user: user._id,
    company: company._id,
    role: 'admin_hr',
    permissions: {
      canPostJobs: true,
      canPostInternships: true,
      canScheduleInterviews: true,
      canViewAnalytics: true,
    },
  });

  return { user, company, hr };
};

exports.objectId = () => new mongoose.Types.ObjectId();