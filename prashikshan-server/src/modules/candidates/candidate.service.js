const Student = require('../../models/Student');
const Application = require('../../models/Application');
const Job = require('../../models/Job');
const ApiError = require('../../shared/ApiError');

/**
 * Candidate search/filtering for HR/recruiters and placement officers.
 * Wraps Student with resume-presence and skills/CGPA filtering — the
 * "Resume Filtering" and "Candidate Search" pieces of Phase 13.
 */
exports.searchCandidates = async (reqQuery, tenantFilter = {}) => {
  const filter = { isActive: true };
  if (tenantFilter.collegeId) filter.college = tenantFilter.collegeId;

  if (reqQuery.skills) {
    const skills = reqQuery.skills.split(',').map((skill) => skill.trim()).filter(Boolean);
    if (skills.length) filter['skills.name'] = { $in: skills };
  }
  if (reqQuery.minCgpa !== undefined && reqQuery.minCgpa !== '') filter.cgpa = { $gte: parseFloat(reqQuery.minCgpa) };
  if (reqQuery.department) filter.department = reqQuery.department;
  if (reqQuery.hasResume === 'true') filter['resume.url'] = { $ne: null, $exists: true };

  const page = Math.max(parseInt(reqQuery.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(reqQuery.limit, 10) || 20, 1), 100);
  const [items, total] = await Promise.all([
    Student.find(filter)
      .select('user enrollmentNumber department course year semester cgpa skills resume.url isActive')
      .populate('user', 'firstName lastName email profile.avatar')
      .lean()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Student.countDocuments(filter),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

exports.getCandidateProfile = async (studentId) => {
  const student = await Student.findById(studentId).populate('userId', 'name email avatarUrl');
  if (!student) throw ApiError.notFound('Candidate not found');
  return student;
};

exports.getCandidateApplications = async (studentId, tenantFilter = {}) => {
  const filter = { studentId };
  if (tenantFilter.company) {
    const companyJobIds = await Job.find({ company: tenantFilter.company }).distinct('_id');
    filter.jobId = { $in: companyJobIds };
  }
  return Application.find(filter).populate('jobId', 'title company status');
};