const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const resumeService = require('./resume.service');

exports.list = catchAsync(async (req, res) => {
  const resumes = await resumeService.listResumes(req.user._id);
  sendSuccess(res, { data: resumes });
});

exports.create = catchAsync(async (req, res) => {
  const resume = await resumeService.createResume(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Resume created', data: resume });
});

exports.getById = catchAsync(async (req, res) => {
  const resume = await resumeService.getResumeById(req.user._id, req.params.id);
  sendSuccess(res, { data: resume });
});

exports.update = catchAsync(async (req, res) => {
  const resume = await resumeService.updateResume(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Resume saved', data: resume });
});

exports.remove = catchAsync(async (req, res) => {
  await resumeService.deleteResume(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Resume deleted' });
});

exports.listVersions = catchAsync(async (req, res) => {
  const versions = await resumeService.listVersions(req.user._id, req.params.id);
  sendSuccess(res, { data: versions });
});

exports.createVersion = catchAsync(async (req, res) => {
  const version = await resumeService.createVersion(req.user._id, req.params.id, req.body?.label);
  sendSuccess(res, { statusCode: 201, message: 'Version snapshot saved', data: version });
});

exports.restoreVersion = catchAsync(async (req, res) => {
  const resume = await resumeService.restoreVersion(req.user._id, req.params.id, req.params.versionId);
  sendSuccess(res, { message: 'Version restored', data: resume });
});

exports.updateShare = catchAsync(async (req, res) => {
  const resume = await resumeService.updateShareSettings(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Share settings updated', data: resume });
});

exports.exportPdf = catchAsync(async (req, res) => {
  const { buffer, resume } = await resumeService.exportPdfBuffer(req.user._id, req.params.id);
  const safeName = (resume.sections?.personalInfo?.fullName || 'Student')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const safeRole = (resume.targetRole || resume.title || 'Resume')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const filename = `${safeName}_${safeRole}_Resume.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(buffer);
});

exports.getPublicByToken = catchAsync(async (req, res) => {
  const resume = await resumeService.getPublicResume(req.params.shareToken);
  sendSuccess(res, { data: resume });
});
