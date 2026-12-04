const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const hackathonService = require('./hackathon.service');

// Hackathon CRUD
exports.createHackathon = catchAsync(async (req, res) => {
  const hackathon = await hackathonService.createHackathon(req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Hackathon created successfully',
    data: hackathon,
  });
});

exports.listHackathons = catchAsync(async (req, res) => {
  const result = await hackathonService.listHackathons(req.query, req.user);
  sendSuccess(res, {
    message: 'Hackathons retrieved',
    data: result.hackathons,
    meta: result.pagination,
  });
});

exports.getHackathonById = catchAsync(async (req, res) => {
  const hackathon = await hackathonService.getHackathonById(req.params.id, req.user);
  sendSuccess(res, {
    message: 'Hackathon details retrieved',
    data: hackathon,
  });
});

exports.updateHackathon = catchAsync(async (req, res) => {
  const hackathon = await hackathonService.updateHackathon(req.params.id, req.body, req.user);
  sendSuccess(res, {
    message: 'Hackathon updated',
    data: hackathon,
  });
});

exports.assignJudges = catchAsync(async (req, res) => {
  const hackathon = await hackathonService.assignJudges(req.params.id, req.body.judgeIds, req.user);
  sendSuccess(res, {
    message: 'Judges successfully assigned',
    data: hackathon,
  });
});

// Problem Statements
exports.createProblemStatement = catchAsync(async (req, res) => {
  const problem = await hackathonService.createProblemStatement(req.params.id, req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Problem statement added',
    data: problem,
  });
});

exports.listProblemStatements = catchAsync(async (req, res) => {
  const problems = await hackathonService.listProblemStatements(req.params.id);
  sendSuccess(res, {
    message: 'Problem statements retrieved',
    data: problems,
  });
});

exports.updateProblemStatement = catchAsync(async (req, res) => {
  const problem = await hackathonService.updateProblemStatement(
    req.params.id,
    req.params.problemId,
    req.body,
    req.user
  );
  sendSuccess(res, {
    message: 'Problem statement updated',
    data: problem,
  });
});

exports.deleteProblemStatement = catchAsync(async (req, res) => {
  const result = await hackathonService.deleteProblemStatement(
    req.params.id,
    req.params.problemId,
    req.user
  );
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});

// Teams
exports.createTeam = catchAsync(async (req, res) => {
  const team = await hackathonService.createTeam(req.params.id, req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Team successfully registered',
    data: team,
  });
});

exports.joinTeam = catchAsync(async (req, res) => {
  const team = await hackathonService.joinTeam(req.params.id, req.body.inviteCode, req.user);
  sendSuccess(res, {
    message: 'Successfully joined team',
    data: team,
  });
});

exports.selectProblemStatement = catchAsync(async (req, res) => {
  const team = await hackathonService.selectProblemStatement(
    req.params.id,
    req.params.teamId,
    req.body.problemStatementId,
    req.user
  );
  sendSuccess(res, {
    message: 'Problem statement selected for team',
    data: team,
  });
});

exports.getTeamById = catchAsync(async (req, res) => {
  const team = await hackathonService.getTeamById(req.params.teamId, req.user);
  sendSuccess(res, {
    message: 'Team details retrieved',
    data: team,
  });
});

exports.getMyTeam = catchAsync(async (req, res) => {
  const team = await hackathonService.getMyTeam(req.params.id, req.user);
  sendSuccess(res, {
    message: 'User team retrieved',
    data: team,
  });
});

// Submissions
exports.createOrUpdateSubmission = catchAsync(async (req, res) => {
  const submission = await hackathonService.createOrUpdateSubmission(req.params.id, req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Submission successfully received',
    data: submission,
  });
});

exports.listSubmissions = catchAsync(async (req, res) => {
  const submissions = await hackathonService.listSubmissions(req.params.id, req.user);
  sendSuccess(res, {
    message: 'Submissions retrieved',
    data: submissions,
  });
});

// Judging & Evaluation
exports.submitJudgeEvaluation = catchAsync(async (req, res) => {
  const evaluation = await hackathonService.submitJudgeEvaluation(
    req.params.id,
    req.params.submissionId,
    req.body,
    req.user
  );
  sendSuccess(res, {
    statusCode: 201,
    message: 'Evaluation saved successfully',
    data: evaluation,
  });
});

exports.getJudgeEvaluationsForSubmission = catchAsync(async (req, res) => {
  const evaluations = await hackathonService.getJudgeEvaluationsForSubmission(
    req.params.id,
    req.params.submissionId,
    req.user
  );
  sendSuccess(res, {
    message: 'Evaluations retrieved',
    data: evaluations,
  });
});

// Leaderboard & Results
exports.getLeaderboard = catchAsync(async (req, res) => {
  const leaderboard = await hackathonService.getLeaderboard(req.params.id, req.user);
  sendSuccess(res, {
    message: 'Leaderboard retrieved',
    data: leaderboard,
  });
});

exports.publishResults = catchAsync(async (req, res) => {
  const result = await hackathonService.publishResults(req.params.id, req.body, req.user);
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});

// Certificates
exports.issueHackathonCertificates = catchAsync(async (req, res) => {
  const result = await hackathonService.issueHackathonCertificates(req.params.id, req.user);
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});
