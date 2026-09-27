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

exports.addSkill = catchAsync(async (req, res) => {
  const student = await studentService.addSkill(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Skill added', data: student });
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

exports.uploadResume = catchAsync(async (req, res) => {
  const student = await studentService.uploadResume(req.user._id, req.file);
  sendSuccess(res, { message: 'Resume uploaded', data: student });
});

exports.updatePortfolioLinks = catchAsync(async (req, res) => {
  const student = await studentService.updatePortfolioLinks(req.user._id, req.body);
  sendSuccess(res, { message: 'Portfolio links updated', data: student });
});

exports.addProject = catchAsync(async (req, res) => {
  const student = await studentService.addProject(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Project added', data: student });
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