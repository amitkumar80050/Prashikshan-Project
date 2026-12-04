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
  const company = await companyService.getCompany(req.params.id, req.user);
  sendSuccess(res, { data: company });
});

exports.list = catchAsync(async (req, res) => {
  const result = await companyService.listCompanies(req.query, req.user);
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

exports.listCompanyMentors = catchAsync(async (req, res) => {
  const mentors = await companyService.listCompanyMentors(req.params.id, req.user);
  sendSuccess(res, { data: mentors });
});

exports.inviteCompanyMentor = catchAsync(async (req, res) => {
  const mentor = await companyService.inviteCompanyMentor(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Mentor invitation sent', data: mentor });
});

exports.submitVerification = catchAsync(async (req, res) => {
  const company = await companyService.submitVerification(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Verification documents submitted', data: company });
});

exports.listTeam = catchAsync(async (req, res) => {
  const team = await companyService.listTeam(req.params.id, req.user);
  sendSuccess(res, { data: team });
});

exports.inviteTeamMember = catchAsync(async (req, res) => {
  const member = await companyService.inviteTeamMember(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Team member invited', data: member });
});

exports.updateTeamMember = catchAsync(async (req, res) => {
  const member = await companyService.updateTeamMember(req.params.id, req.params.userId, req.body, req.user);
  sendSuccess(res, { message: 'Team member updated', data: member });
});

exports.removeTeamMember = catchAsync(async (req, res) => {
  const member = await companyService.removeTeamMember(req.params.id, req.params.userId, req.user);
  sendSuccess(res, { message: 'Team access revoked', data: member });
});

exports.listCompanyJobs = catchAsync(async (req, res) => {
  const jobs = await companyService.listCompanyJobs(req.params.id, req.user);
  sendSuccess(res, { data: jobs });
});

exports.createCompanyJob = catchAsync(async (req, res) => {
  const job = await companyService.createCompanyJob(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Job requisition created', data: job });
});

exports.updateCompanyJob = catchAsync(async (req, res) => {
  const job = await companyService.updateCompanyJob(req.params.id, req.params.jobId, req.body, req.user);
  sendSuccess(res, { message: 'Job requisition updated', data: job });
});

exports.listCompanyInternships = catchAsync(async (req, res) => {
  const internships = await companyService.listCompanyInternships(req.params.id, req.user);
  sendSuccess(res, { data: internships });
});

exports.createCompanyInternship = catchAsync(async (req, res) => {
  const internship = await companyService.createCompanyInternship(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Internship posted', data: internship });
});

exports.updateCompanyInternship = catchAsync(async (req, res) => {
  const internship = await companyService.updateCompanyInternship(req.params.id, req.params.internshipId, req.body, req.user);
  sendSuccess(res, { message: 'Internship updated', data: internship });
});

exports.listCompanyProjects = catchAsync(async (req, res) => {
  const projects = await companyService.listCompanyProjects(req.params.id, req.user);
  sendSuccess(res, { data: projects });
});

exports.createCompanyProject = catchAsync(async (req, res) => {
  const project = await companyService.createCompanyProject(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Project challenge created', data: project });
});

exports.updateCompanyProject = catchAsync(async (req, res) => {
  const project = await companyService.updateCompanyProject(req.params.id, req.params.projectId, req.body, req.user);
  sendSuccess(res, { message: 'Project updated', data: project });
});

exports.listCompanyCandidates = catchAsync(async (req, res) => {
  const candidates = await companyService.listCompanyCandidates(req.params.id, req.query, req.user);
  sendSuccess(res, { data: candidates });
});

exports.updateCompanyCandidateStage = catchAsync(async (req, res) => {
  const app = await companyService.updateCompanyCandidateStage(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Candidate stage updated', data: app });
});

exports.listCompanyInterviews = catchAsync(async (req, res) => {
  const interviews = await companyService.listCompanyInterviews(req.params.id, req.user);
  sendSuccess(res, { data: interviews });
});

exports.scheduleCompanyInterview = catchAsync(async (req, res) => {
  const interview = await companyService.scheduleCompanyInterview(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Interview scheduled', data: interview });
});

exports.listCompanyMentorships = catchAsync(async (req, res) => {
  const result = await companyService.listCompanyMentorships(req.params.id, req.user);
  sendSuccess(res, { data: result });
});

exports.createCompanyMentorship = catchAsync(async (req, res) => {
  const session = await companyService.createCompanyMentorship(req.params.id, req.body, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Mentorship opportunity created', data: session });
});

exports.getCompanyAnalytics = catchAsync(async (req, res) => {
  const analytics = await companyService.getCompanyAnalytics(req.params.id, req.user);
  sendSuccess(res, { data: analytics });
});