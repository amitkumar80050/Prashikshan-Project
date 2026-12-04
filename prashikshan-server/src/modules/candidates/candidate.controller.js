const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const candidateService = require('./candidate.service');

exports.searchCandidates = catchAsync(async (req, res) => {
  const { items, meta } = await candidateService.searchCandidates(req.query, req.tenantFilter);
  sendSuccess(res, { message: 'Candidates list', data: items, meta });
});

exports.getCandidateProfile = catchAsync(async (req, res) => {
  const candidate = await candidateService.getCandidateProfile(req.params.studentId);
  sendSuccess(res, { message: 'Candidate profile', data: candidate });
});

exports.getCandidateApplications = catchAsync(async (req, res) => {
  const applications = await candidateService.getCandidateApplications(req.params.studentId, req.tenantFilter);
  sendSuccess(res, { message: 'Candidate applications', data: applications });
});