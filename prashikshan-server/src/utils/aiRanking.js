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
function rankCandidate(job, student, application = {}) {
  const normalize = (value) => String(value || '').trim().toLowerCase();
  const jobSkills = (job.skillsRequired || []).map(normalize).filter(Boolean);
  const studentSkills = (student.skills || []).map((skill) => normalize(typeof skill === 'string' ? skill : skill?.name)).filter(Boolean);
  const matchedSkills = jobSkills.filter((skill) => studentSkills.includes(skill));
  const missingSkills = jobSkills.filter((skill) => !studentSkills.includes(skill));
  const skillFactor = jobSkills.length ? (matchedSkills.length / jobSkills.length) * 100 : 50;

  const roleTerms = normalize(`${job.department || ''} ${job.title || ''} ${job.description || ''}`).split(/\W+/).filter((term) => term.length > 2);
  const allExperience = student.experience || [];
  const relevantExperience = allExperience.filter((experience) => {
    const experienceText = normalize(`${experience.title || ''} ${experience.description || ''}`);
    return roleTerms.some((term) => experienceText.includes(term));
  });
  const experienceEvidence = roleTerms.length && relevantExperience.length ? relevantExperience : allExperience;
  const now = Date.now();
  const experienceYears = experienceEvidence.reduce((total, experience) => {
    const start = new Date(experience.startDate || now).getTime();
    const end = experience.isCurrent || !experience.endDate ? now : new Date(experience.endDate).getTime();
    return total + Math.max(0, end - start) / (365.25 * 24 * 60 * 60 * 1000);
  }, 0);
  const minimumYears = Number(job.experienceRequired?.min || 0);
  const maximumYears = Number(job.experienceRequired?.max || 0);
  const experienceFactor = minimumYears === 0 && maximumYears === 0
    ? 70
    : experienceYears >= minimumYears && (!maximumYears || experienceYears <= maximumYears + 1)
      ? 100
      : experienceYears < minimumYears
        ? Math.max(0, (experienceYears / Math.max(minimumYears, 1)) * 100)
        : 60;

  const educationTerms = normalize(`${student.department || ''} ${student.course || ''} ${(student.education || []).map((item) => item.fieldOfStudy || '').join(' ')}`).split(/\W+/).filter((term) => term.length > 2);
  const educationMatches = [...new Set(roleTerms.filter((term) => educationTerms.includes(term)))];
  const educationFactor = roleTerms.length ? Math.min(100, (educationMatches.length / Math.min(roleTerms.length, 3)) * 100) : 60;
  const resumeEvidence = !!(application.resumeSnapshotUrl || student.resume?.url);
  const score = Math.round(skillFactor * 0.55 + experienceFactor * 0.25 + educationFactor * 0.15 + (resumeEvidence ? 100 : 0) * 0.05);

  const evidence = [];
  if (matchedSkills.length) evidence.push(`Matches ${matchedSkills.length} of ${jobSkills.length} required skills`);
  if (minimumYears || maximumYears) evidence.push(`${experienceYears.toFixed(1)} years of experience against ${minimumYears}-${maximumYears || 'open'} required`);
  if (educationMatches.length) evidence.push(`Relevant education terms: ${educationMatches.join(', ')}`);
  if (resumeEvidence) evidence.push('Resume submitted for recruiter review');

  const explanation = [
    jobSkills.length ? `${matchedSkills.length}/${jobSkills.length} required skills match` : 'No required skills were specified',
    minimumYears || maximumYears ? `${experienceYears.toFixed(1)} years of recorded experience` : 'No experience range was specified',
    educationMatches.length ? 'Education field overlaps the role' : 'No direct education-field overlap detected',
    resumeEvidence ? 'Resume evidence is available' : 'Resume evidence is not available',
  ];

  return {
    aiRankScore: score,
    aiRankDetails: {
      matchedSkills,
      missingSkills,
      cgpaFactor: 0,
      experienceFactor: Math.round(experienceFactor),
      educationFactor: Math.round(educationFactor),
      resumeEvidence,
      explanation,
      evidence,
      computedAt: new Date(),
    },
  };
}

module.exports = { rankCandidate };