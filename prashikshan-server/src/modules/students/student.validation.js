const ApiError = require('../../shared/ApiError');

function isValidUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function validateProfileUpdate(req, res, next) {
  const { year, semester, cgpa } = req.body;
  const errors = [];

  if (year !== undefined && (Number(year) < 1 || Number(year) > 6)) {
    errors.push({ field: 'year', message: 'Year must be between 1 and 6' });
  }
  if (semester !== undefined && (Number(semester) < 1 || Number(semester) > 12)) {
    errors.push({ field: 'semester', message: 'Semester must be between 1 and 12' });
  }
  if (cgpa !== undefined && (Number(cgpa) < 0 || Number(cgpa) > 10)) {
    errors.push({ field: 'cgpa', message: 'CGPA must be between 0 and 10' });
  }

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateEducation(req, res, next) {
  const { level, institution } = req.body;
  const errors = [];

  if (!level) errors.push({ field: 'level', message: 'Education level is required' });
  if (!institution || !institution.trim()) errors.push({ field: 'institution', message: 'Institution is required' });

  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateSkill(req, res, next) {
  const { name, level, yearsOfExperience } = req.body;
  const errors = [];
  if (!name || !name.trim()) {
    errors.push({ field: 'name', message: 'Skill name is required' });
  }
  if (level !== undefined && !['beginner', 'intermediate', 'advanced', 'expert'].includes(level)) {
    errors.push({ field: 'level', message: 'Select a valid skill level' });
  }
  if (yearsOfExperience !== undefined && (!Number.isFinite(Number(yearsOfExperience)) || Number(yearsOfExperience) < 0 || Number(yearsOfExperience) > 80)) {
    errors.push({ field: 'yearsOfExperience', message: 'Years of experience must be between 0 and 80' });
  }
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateAchievement(req, res, next) {
  const { title } = req.body;
  if (!title || !title.trim()) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'title', message: 'Achievement title is required' }]));
  }
  return next();
}

function validateProject(req, res, next) {
  const { title, link, repoUrl, liveUrl } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Project title is required' });
  if (!isValidUrl(link)) errors.push({ field: 'link', message: 'Enter a valid http or https URL' });
  if (!isValidUrl(repoUrl)) errors.push({ field: 'repoUrl', message: 'Enter a valid http or https repository URL' });
  if (!isValidUrl(liveUrl)) errors.push({ field: 'liveUrl', message: 'Enter a valid http or https live demo URL' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateSkillUpdate(req, res, next) {
  const { name, level, yearsOfExperience } = req.body;
  const errors = [];
  if (name !== undefined && !String(name).trim()) {
    errors.push({ field: 'name', message: 'Skill name cannot be empty' });
  }
  if (level !== undefined && !['beginner', 'intermediate', 'advanced', 'expert'].includes(level)) {
    errors.push({ field: 'level', message: 'Select a valid skill level' });
  }
  if (yearsOfExperience !== undefined && (!Number.isFinite(Number(yearsOfExperience)) || Number(yearsOfExperience) < 0 || Number(yearsOfExperience) > 80)) {
    errors.push({ field: 'yearsOfExperience', message: 'Years of experience must be between 0 and 80' });
  }
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateExperience(req, res, next) {
  const { title, company, startDate, endDate, isCurrent, employmentType, description } = req.body;
  const errors = [];
  if (!title || !title.trim()) errors.push({ field: 'title', message: 'Role title is required' });
  if (!company || !company.trim()) errors.push({ field: 'company', message: 'Company or organization is required' });
  if (!startDate || Number.isNaN(Date.parse(startDate))) errors.push({ field: 'startDate', message: 'A valid start date is required' });
  if (endDate && Number.isNaN(Date.parse(endDate))) errors.push({ field: 'endDate', message: 'Enter a valid end date' });
  if (startDate && endDate && Date.parse(endDate) < Date.parse(startDate)) errors.push({ field: 'endDate', message: 'End date must be after start date' });
  if (isCurrent && endDate) errors.push({ field: 'endDate', message: 'Current roles should not have an end date' });
  if (employmentType && !['full_time', 'part_time', 'internship', 'contract', 'volunteer', 'other'].includes(employmentType)) {
    errors.push({ field: 'employmentType', message: 'Select a valid experience type' });
  }
  if (description && description.length > 2000) errors.push({ field: 'description', message: 'Description must be 2000 characters or fewer' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateCertification(req, res, next) {
  const { name, issuer, issueDate, expirationDate, credentialUrl } = req.body;
  const errors = [];
  if (!name || !name.trim()) errors.push({ field: 'name', message: 'Certification name is required' });
  if (!issuer || !issuer.trim()) errors.push({ field: 'issuer', message: 'Issuing organization is required' });
  if (issueDate && Number.isNaN(Date.parse(issueDate))) errors.push({ field: 'issueDate', message: 'Enter a valid issue date' });
  if (expirationDate && Number.isNaN(Date.parse(expirationDate))) errors.push({ field: 'expirationDate', message: 'Enter a valid expiration date' });
  if (issueDate && expirationDate && Date.parse(expirationDate) < Date.parse(issueDate)) errors.push({ field: 'expirationDate', message: 'Expiration date must be after issue date' });
  if (!isValidUrl(credentialUrl)) errors.push({ field: 'credentialUrl', message: 'Enter a valid http or https URL' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validateCareerGoal(req, res, next) {
  const { targetRole, industry, details, targetDate } = req.body;
  const errors = [];
  if (!targetRole || !targetRole.trim()) errors.push({ field: 'targetRole', message: 'Target role is required' });
  if (targetRole && targetRole.length > 120) errors.push({ field: 'targetRole', message: 'Target role must be 120 characters or fewer' });
  if (industry && industry.length > 120) errors.push({ field: 'industry', message: 'Industry must be 120 characters or fewer' });
  if (details && details.length > 1000) errors.push({ field: 'details', message: 'Details must be 1000 characters or fewer' });
  if (targetDate && Number.isNaN(Date.parse(targetDate))) errors.push({ field: 'targetDate', message: 'Enter a valid target date' });
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

function validatePortfolioLinks(req, res, next) {
  const allowed = ['github', 'linkedin', 'twitter', 'website'];
  const errors = allowed
    .filter((key) => req.body[key] !== undefined && !isValidUrl(req.body[key]))
    .map((key) => ({ field: key, message: 'Enter a valid http or https URL' }));
  if (errors.length) return next(ApiError.badRequest('Validation failed', errors));
  return next();
}

module.exports = {
  validateProfileUpdate,
  validateEducation,
  validateSkill,
  validateSkillUpdate,
  validateAchievement,
  validateProject,
  validateExperience,
  validateCertification,
  validateCareerGoal,
  validatePortfolioLinks,
};
