const ApiError = require('../../shared/ApiError');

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
  const { name } = req.body;
  if (!name || !name.trim()) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'name', message: 'Skill name is required' }]));
  }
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
  const { title } = req.body;
  if (!title || !title.trim()) {
    return next(ApiError.badRequest('Validation failed', [{ field: 'title', message: 'Project title is required' }]));
  }
  return next();
}

module.exports = {
  validateProfileUpdate,
  validateEducation,
  validateSkill,
  validateAchievement,
  validateProject,
};