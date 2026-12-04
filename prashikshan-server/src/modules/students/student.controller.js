const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const studentService = require('./student.service');

exports.getMyProfile = catchAsync(async (req, res) => {
  const student = await studentService.getMyProfile(req.user._id);
  sendSuccess(res, { data: student });
});

exports.updateMyProfile = catchAsync(async (req, res) => {
  const student = await studentService.updateMyProfile(req.user._id, req.body);
  sendSuccess(res, { message: 'Profile updated', data: student });
});

exports.addEducation = catchAsync(async (req, res) => {
  const student = await studentService.addEducation(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Education added', data: student });
});

exports.updateEducation = catchAsync(async (req, res) => {
  const student = await studentService.updateEducation(req.user._id, req.params.eduId, req.body);
  sendSuccess(res, { message: 'Education updated', data: student });
});

exports.removeEducation = catchAsync(async (req, res) => {
  const student = await studentService.removeEducation(req.user._id, req.params.eduId);
  sendSuccess(res, { message: 'Education removed', data: student });
});

exports.addExperience = catchAsync(async (req, res) => {
  const student = await studentService.addExperience(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Experience added', data: student });
});

exports.updateExperience = catchAsync(async (req, res) => {
  const student = await studentService.updateExperience(req.user._id, req.params.experienceId, req.body);
  sendSuccess(res, { message: 'Experience updated', data: student });
});

exports.removeExperience = catchAsync(async (req, res) => {
  const student = await studentService.removeExperience(req.user._id, req.params.experienceId);
  sendSuccess(res, { message: 'Experience removed', data: student });
});

exports.updateCareerGoal = catchAsync(async (req, res) => {
  const student = await studentService.updateCareerGoal(req.user._id, req.body);
  sendSuccess(res, { message: 'Career goal saved', data: student });
});

exports.addSkill = catchAsync(async (req, res) => {
  const student = await studentService.addSkill(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Skill added', data: student });
});

exports.updateSkill = catchAsync(async (req, res) => {
  const student = await studentService.updateSkill(req.user._id, req.params.skillId, req.body);
  sendSuccess(res, { message: 'Skill updated', data: student });
});

exports.removeSkill = catchAsync(async (req, res) => {
  const student = await studentService.removeSkill(req.user._id, req.params.skillId);
  sendSuccess(res, { message: 'Skill removed', data: student });
});

exports.addAchievement = catchAsync(async (req, res) => {
  const student = await studentService.addAchievement(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Achievement added', data: student });
});

exports.removeAchievement = catchAsync(async (req, res) => {
  const student = await studentService.removeAchievement(req.user._id, req.params.achievementId);
  sendSuccess(res, { message: 'Achievement removed', data: student });
});

exports.addCertification = catchAsync(async (req, res) => {
  const student = await studentService.addCertification(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Certification added', data: student });
});

exports.updateCertification = catchAsync(async (req, res) => {
  const student = await studentService.updateCertification(req.user._id, req.params.certificationId, req.body);
  sendSuccess(res, { message: 'Certification updated', data: student });
});

exports.removeCertification = catchAsync(async (req, res) => {
  const student = await studentService.removeCertification(req.user._id, req.params.certificationId);
  sendSuccess(res, { message: 'Certification removed', data: student });
});

exports.uploadResume = catchAsync(async (req, res) => {
  const student = await studentService.uploadResume(req.user._id, req.file);
  const { resume } = student;
  sendSuccess(res, {
    message: 'Resume uploaded',
    data: { resume: {
      url: resume.url,
      version: resume.version,
      uploadedAt: resume.uploadedAt,
      originalName: resume.originalName,
      mimeType: resume.mimeType,
    } },
  });
});

exports.getResume = catchAsync(async (req, res) => {
  const resume = await studentService.getResume(req.user._id);
  if (resume.url) return res.redirect(resume.url);
  res.set('Content-Type', resume.mimeType);
  res.set('Content-Disposition', `attachment; filename="${resume.originalName.replace(/[\r\n\"]/g, '_')}"`);
  return res.send(resume.data);
});

exports.deleteResume = catchAsync(async (req, res) => {
  const student = await studentService.deleteResume(req.user._id);
  sendSuccess(res, { message: 'Resume removed', data: student });
});

exports.updatePortfolioLinks = catchAsync(async (req, res) => {
  const student = await studentService.updatePortfolioLinks(req.user._id, req.body);
  sendSuccess(res, { message: 'Portfolio links updated', data: student });
});

exports.addProject = catchAsync(async (req, res) => {
  const student = await studentService.addProject(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Project added', data: student });
});

exports.updateProject = catchAsync(async (req, res) => {
  const student = await studentService.updateProject(req.user._id, req.params.projectId, req.body);
  sendSuccess(res, { message: 'Project updated', data: student });
});

exports.removeProject = catchAsync(async (req, res) => {
  const student = await studentService.removeProject(req.user._id, req.params.projectId);
  sendSuccess(res, { message: 'Project removed', data: student });
});

exports.syncGithub = catchAsync(async (req, res) => {
  const student = await studentService.syncGithubStats(req.user._id);
  sendSuccess(res, { message: 'GitHub stats synced', data: student.portfolio.githubStats });
});

exports.getDashboard = catchAsync(async (req, res) => {
  const dashboard = await studentService.getDashboard(req.user._id);
  sendSuccess(res, { data: dashboard });
});

exports.list = catchAsync(async (req, res) => {
  const result = await studentService.listStudents(req.query);
  sendSuccess(res, { message: 'Students retrieved', data: result.students, meta: result.pagination });
});

exports.getById = catchAsync(async (req, res) => {
  const student = await studentService.getStudentById(req.params.id);
  sendSuccess(res, { data: student });
});

exports.getSavedInternships = catchAsync(async (req, res) => {
  const saved = await studentService.getSavedInternships(req.user._id);
  sendSuccess(res, { data: saved });
});

exports.saveInternship = catchAsync(async (req, res) => {
  const saved = await studentService.saveInternship(req.user._id, req.params.internshipId);
  sendSuccess(res, { message: 'Internship saved', data: saved });
});

exports.unsaveInternship = catchAsync(async (req, res) => {
  const saved = await studentService.unsaveInternship(req.user._id, req.params.internshipId);
  sendSuccess(res, { message: 'Internship removed from saved', data: saved });
});

exports.updateStudentByAdmin = catchAsync(async (req, res) => {
  const student = await studentService.updateStudentByAdmin(req.params.id, req.body);
  sendSuccess(res, { message: 'Student record updated', data: student });
});
