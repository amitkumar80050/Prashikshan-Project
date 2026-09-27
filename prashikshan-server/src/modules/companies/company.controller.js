const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const companyService = require('./company.service');

exports.getMyCompany = catchAsync(async (req, res) => {
  const company = await companyService.getCompanyForUser(req.user);
  sendSuccess(res, { data: company });
});

exports.create = catchAsync(async (req, res) => {
  const company = await companyService.createCompany(req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Company created', data: company });
});

exports.getById = catchAsync(async (req, res) => {
  const company = await companyService.getCompany(req.params.id);
  sendSuccess(res, { data: company });
});

exports.list = catchAsync(async (req, res) => {
  const result = await companyService.listCompanies(req.query);
  sendSuccess(res, { message: 'Companies retrieved', data: result.companies, meta: result.pagination });
});

exports.verify = catchAsync(async (req, res) => {
  const company = await companyService.verifyCompany(req.params.id, req.user);
  sendSuccess(res, { message: 'Company verified', data: company });
});

exports.update = catchAsync(async (req, res) => {
  const company = await companyService.updateCompany(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Company updated', data: company });
});

exports.listRecruiters = catchAsync(async (req, res) => {
  const recruiters = await companyService.listRecruiters(req.params.id, req.user);
  sendSuccess(res, { data: recruiters.map((r) => r.toSafeObject()) });
});

exports.inviteRecruiter = catchAsync(async (req, res) => {
  const user = await companyService.inviteRecruiter(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Recruiter invited', data: user });
});

exports.removeRecruiter = catchAsync(async (req, res) => {
  const user = await companyService.removeRecruiter(req.params.id, req.params.userId, req.user);
  sendSuccess(res, { message: 'Recruiter deactivated', data: user });
});