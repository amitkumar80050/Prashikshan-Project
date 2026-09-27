const Internship = require('../../models/Internship');
const Student = require('../../models/Student');
const ApiError = require('../../shared/ApiError');

/**
 * Simple, explainable skill-overlap scoring — not ML-based. Phase 16
 * will add an AI-driven recommender on top of this same data; this
 * gives the frontend something functional to show in the meantime,
 * and doubles as a sane fallback if the AI service is ever unavailable.
 */
exports.recommendedInternships = async (userId, limit = 10) => {
  const student = await Student.findOne({ user: userId });
  if (!student) throw ApiError.badRequest('Complete your student profile to get recommendations');

  const studentSkills = (student.skills || []).map((s) => s.name.toLowerCase());
  const candidates = await Internship.find({
    status: 'published',
    applicationDeadline: { $gte: new Date() },
  })
    .populate('company', 'name industry isVerified')
    .limit(200); // reasonable working set before scoring

  const scored = candidates
    .map((internship) => {
      const requiredSkills = (internship.skillsRequired || []).map((s) => s.toLowerCase());
      const overlap = requiredSkills.filter((s) => studentSkills.includes(s));
      const cgpaEligible = !internship.eligibility?.minCgpa || student.cgpa >= internship.eligibility.minCgpa;
      const deptEligible = !internship.eligibility?.departments?.length || internship.eligibility.departments.includes(student.department);

      let score = 0;
      if (requiredSkills.length > 0) score += (overlap.length / requiredSkills.length) * 60;
      if (cgpaEligible) score += 20;
      if (deptEligible) score += 20;

      return { internship, score, matchingSkills: overlap };
    })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((c) => ({
    internship: c.internship,
    matchScore: Math.round(c.score),
    matchingSkills: c.matchingSkills,
  }));
};

exports.similarInternships = async (internshipId, limit = 5) => {
  const source = await Internship.findById(internshipId);
  if (!source) throw ApiError.notFound('Internship not found');

  const candidates = await Internship.find({
    _id: { $ne: internshipId },
    status: 'published',
    skillsRequired: { $in: source.skillsRequired || [] },
  })
    .populate('company', 'name')
    .limit(limit);

  return candidates;
};