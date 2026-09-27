const Student = require('../../models/Student');
const Application = require('../../models/Application');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');

/**
 * Candidate search/filtering for HR/recruiters and placement officers.
 * Wraps Student with resume-presence and skills/CGPA filtering — the
 * "Resume Filtering" and "Candidate Search" pieces of Phase 13.
 */
exports.searchCandidates = async (reqQuery, tenantFilter = {}) => {
  const filter = { ...tenantFilter };

  if (reqQuery.skills) {
    const skills = reqQuery.skills.split(',').map((s) => s.trim());
    filter.skills = { $in: skills };
  }
  if (reqQuery.minCgpa) filter.cgpa = { $gte: parseFloat(reqQuery.minCgpa) };
  if (reqQuery.department) filter.department = reqQuery.department;
  if (reqQuery.hasResume === 'true') filter.resumeUrl = { $ne: null, $exists: true };
  if (reqQuery.placementStatus) filter.placementStatus = reqQuery.placementStatus;

  const cleanedQuery = { ...reqQuery };
  ['skills', 'minCgpa', 'department', 'hasResume', 'placementStatus'].forEach((k) => delete cleanedQuery[k]);

  const { items, meta } = await buildQuery(
    Student.find(filter).populate('userId', 'name email avatarUrl').getQuery
      ? Student // buildQuery expects a Model; population handled below per-row
      : Student,
    cleanedQuery,
    { searchFields: [] }
  );

  // Populate after pagination to keep queryBuilder generic across modules.
  const populated = await Student.populate(items, { path: 'userId', select: 'name email avatarUrl' });

  return { items: populated, meta };
};

exports.getCandidateProfile = async (studentId) => {
  const student = await Student.findById(studentId).populate('userId', 'name email avatarUrl');
  if (!student) throw ApiError.notFound('Candidate not found');
  return student;
};

exports.getCandidateApplications = async (studentId) => {
  return Application.find({ studentId }).populate('jobId', 'title companyId status');
};