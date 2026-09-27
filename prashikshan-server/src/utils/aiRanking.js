/**
 * Heuristic candidate-ranking scorer. This is a placeholder for the real
 * AI Candidate Ranking feature built out in Phase 16 (OpenAI/Gemini) —
 * it gives Phase 13's ranking endpoint something real to sort on now,
 * with a stable, explainable score in the meantime.
 *
 * Score components:
 *  - 70% skill overlap between job.skillsRequired and student.skills
 *  - 30% CGPA normalized against the job's minCgpa..10 range
 */
function rankCandidate(job, student) {
  const jobSkills = (job.skillsRequired || []).map((s) => s.toLowerCase().trim());
  const studentSkills = (student.skills || []).map((s) => s.toLowerCase().trim());

  const matchedSkills = jobSkills.filter((skill) => studentSkills.includes(skill));
  const missingSkills = jobSkills.filter((skill) => !studentSkills.includes(skill));
  const skillScore = jobSkills.length ? (matchedSkills.length / jobSkills.length) * 100 : 50;

  const minCgpa = job.eligibility?.minCgpa || 0;
  const cgpaRange = Math.max(10 - minCgpa, 1);
  const cgpaFactor = Math.min(Math.max(((student.cgpa || 0) - minCgpa) / cgpaRange, 0), 1) * 100;

  const finalScore = Math.round(skillScore * 0.7 + cgpaFactor * 0.3);

  return {
    aiRankScore: finalScore,
    aiRankDetails: {
      matchedSkills,
      missingSkills,
      cgpaFactor: Math.round(cgpaFactor),
      computedAt: new Date(),
    },
  };
}

module.exports = { rankCandidate };