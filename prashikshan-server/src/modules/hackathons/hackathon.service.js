const mongoose = require('mongoose');
const Hackathon = require('../../models/Hackathon');
const ProblemStatement = require('../../models/ProblemStatement');
const HackathonTeam = require('../../models/HackathonTeam');
const HackathonSubmission = require('../../models/HackathonSubmission');
const JudgeEvaluation = require('../../models/JudgeEvaluation');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');
const certificateService = require('../certificates/certificate.service');
const logger = require('../../config/logger');

// -------------------------------------------------------------
// 1. HACKATHON CRUD & JUDGES
// -------------------------------------------------------------

exports.createHackathon = async (data, user) => {
  const {
    title,
    tagline,
    description,
    theme,
    bannerUrl,
    mode = 'online',
    venue,
    registrationDeadline,
    startDate,
    submissionDeadline,
    judgingDeadline,
    minTeamSize = 1,
    maxTeamSize = 4,
    prizePool,
    judgingCriteria,
    rules = [],
    tags = [],
    certificateEligible = true,
  } = data;

  if (!title || !description || !registrationDeadline || !startDate || !submissionDeadline) {
    throw ApiError.badRequest(
      'Title, description, registrationDeadline, startDate, and submissionDeadline are required.'
    );
  }

  const regEnd = new Date(registrationDeadline);
  const start = new Date(startDate);
  const subEnd = new Date(submissionDeadline);

  if (start < regEnd) {
    throw ApiError.badRequest('Hackathon start date must be on or after registration deadline.');
  }
  if (subEnd < start) {
    throw ApiError.badRequest('Submission deadline must be after start date.');
  }

  const hackathon = await Hackathon.create({
    title,
    tagline,
    description,
    theme,
    bannerUrl,
    mode,
    venue,
    registrationDeadline: regEnd,
    startDate: start,
    submissionDeadline: subEnd,
    judgingDeadline: judgingDeadline ? new Date(judgingDeadline) : null,
    minTeamSize: Number(minTeamSize) || 1,
    maxTeamSize: Number(maxTeamSize) || 4,
    prizePool,
    judgingCriteria: judgingCriteria && judgingCriteria.length > 0 ? judgingCriteria : undefined,
    rules,
    tags,
    certificateEligible: Boolean(certificateEligible),
    organizer: user._id,
    organizerModel: 'User',
    status: 'registration_open',
  });

  return hackathon;
};

exports.listHackathons = async (query = {}, currentUser = null) => {
  const { status, theme, mode, search, page = 1, limit = 12 } = query;
  const filter = {};

  if (status && status !== 'all') {
    filter.status = status;
  }
  if (theme && theme !== 'all') {
    filter.theme = theme;
  }
  if (mode && mode !== 'all') {
    filter.mode = mode;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { title: regex },
      { tagline: regex },
      { description: regex },
      { theme: regex },
      { tags: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * pageSize;

  const [hackathons, total] = await Promise.all([
    Hackathon.find(filter)
      .populate('organizer', 'firstName lastName email avatar role')
      .sort({ startDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Hackathon.countDocuments(filter),
  ]);

  // If currentUser is present, check their team status
  let userTeamsMap = {};
  if (currentUser && hackathons.length > 0) {
    const hIds = hackathons.map((h) => h._id);
    const teams = await HackathonTeam.find({
      hackathon: { $in: hIds },
      'members.user': currentUser._id,
    })
      .select('hackathon name status leader')
      .lean();

    teams.forEach((t) => {
      userTeamsMap[t.hackathon.toString()] = t;
    });
  }

  const enriched = hackathons.map((h) => ({
    ...h,
    myTeam: userTeamsMap[h._id.toString()] || null,
    isRegistered: Boolean(userTeamsMap[h._id.toString()]),
  }));

  return {
    hackathons: enriched,
    pagination: {
      total,
      page: pageNum,
      limit: pageSize,
      pages: Math.ceil(total / pageSize) || 1,
    },
  };
};

exports.getHackathonById = async (hackathonId, currentUser = null) => {
  if (!mongoose.Types.ObjectId.isValid(hackathonId)) {
    throw ApiError.badRequest('Invalid hackathon ID format.');
  }

  const hackathon = await Hackathon.findById(hackathonId)
    .populate('organizer', 'firstName lastName email avatar role college company')
    .populate('judges', 'firstName lastName email avatar role')
    .lean();

  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found.');
  }

  const problemStatements = await ProblemStatement.find({ hackathon: hackathonId }).lean();

  let myTeam = null;
  let mySubmission = null;
  let isJudge = false;

  if (currentUser) {
    isJudge =
      (hackathon.judges || []).some(
        (j) => j._id.toString() === currentUser._id.toString()
      ) || currentUser.role === 'super_admin';

    myTeam = await HackathonTeam.findOne({
      hackathon: hackathonId,
      'members.user': currentUser._id,
    })
      .populate('members.user', 'firstName lastName email avatar')
      .populate('problemStatement')
      .lean();

    if (myTeam) {
      mySubmission = await HackathonSubmission.findOne({ team: myTeam._id }).lean();
    }
  }

  const isOrganizer =
    currentUser &&
    (hackathon.organizer?._id.toString() === currentUser._id.toString() ||
      currentUser.role === 'super_admin');

  return {
    ...hackathon,
    problemStatements,
    myTeam,
    mySubmission,
    isJudge,
    isOrganizer,
  };
};

exports.updateHackathon = async (hackathonId, data, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found.');
  }

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or admin can update this hackathon.');
  }

  const updatable = [
    'title',
    'tagline',
    'description',
    'theme',
    'bannerUrl',
    'mode',
    'venue',
    'registrationDeadline',
    'startDate',
    'submissionDeadline',
    'judgingDeadline',
    'minTeamSize',
    'maxTeamSize',
    'prizePool',
    'judgingCriteria',
    'rules',
    'tags',
    'status',
    'certificateEligible',
  ];

  updatable.forEach((key) => {
    if (data[key] !== undefined) {
      hackathon[key] = data[key];
    }
  });

  await hackathon.save();
  return hackathon;
};

exports.assignJudges = async (hackathonId, judgeIds, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found.');
  }

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only organizer or admin can assign judges.');
  }

  hackathon.judges = judgeIds;
  await hackathon.save();

  // Notify assigned judges
  for (const jId of judgeIds) {
    notificationService.create({
      recipient: jId,
      type: 'system',
      priority: 'high',
      title: `Assigned as Judge: ${hackathon.title}`,
      body: `You have been appointed as an official judge for ${hackathon.title}. Check the judging portal for submissions.`,
      link: `/hackathons/${hackathon._id}/judge`,
    }).catch((e) => logger.warn(`Failed judge notification: ${e.message}`));
  }

  return hackathon.populate('judges', 'firstName lastName email avatar role');
};

// -------------------------------------------------------------
// 2. PROBLEM STATEMENTS
// -------------------------------------------------------------

exports.createProblemStatement = async (hackathonId, data, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or admin can add problem statements.');
  }

  const problem = await ProblemStatement.create({
    hackathon: hackathonId,
    track: data.track || 'Open Innovation',
    title: data.title,
    description: data.description,
    difficulty: data.difficulty || 'intermediate',
    resources: data.resources || [],
    expectedDeliverables: data.expectedDeliverables || [],
    maxTeams: data.maxTeams || 0,
  });

  return problem;
};

exports.listProblemStatements = async (hackathonId) => {
  return ProblemStatement.find({ hackathon: hackathonId }).sort({ track: 1, title: 1 }).lean();
};

exports.updateProblemStatement = async (hackathonId, problemId, data, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) throw ApiError.forbidden();

  const problem = await ProblemStatement.findOneAndUpdate(
    { _id: problemId, hackathon: hackathonId },
    { $set: data },
    { new: true }
  );
  if (!problem) throw ApiError.notFound('Problem statement not found.');
  return problem;
};

exports.deleteProblemStatement = async (hackathonId, problemId, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) throw ApiError.forbidden();

  await ProblemStatement.findOneAndDelete({ _id: problemId, hackathon: hackathonId });
  return { message: 'Problem statement deleted' };
};

// -------------------------------------------------------------
// 3. TEAM FORMATION & REGISTRATION
// -------------------------------------------------------------

exports.createTeam = async (hackathonId, data, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const now = new Date();
  if (now > new Date(hackathon.registrationDeadline)) {
    throw ApiError.badRequest('Hackathon registration deadline has passed.');
  }

  // Ensure user is not already in a team for this hackathon
  const existingTeam = await HackathonTeam.findOne({
    hackathon: hackathonId,
    'members.user': user._id,
  });
  if (existingTeam) {
    throw ApiError.badRequest('You are already registered in a team for this hackathon.');
  }

  const { name, problemStatementId } = data;
  if (!name || !name.trim()) {
    throw ApiError.badRequest('Team name is required.');
  }

  // Check unique team name
  const nameExists = await HackathonTeam.findOne({
    hackathon: hackathonId,
    name: name.trim(),
  });
  if (nameExists) {
    throw ApiError.badRequest('A team with this name already exists in this hackathon.');
  }

  const team = await HackathonTeam.create({
    hackathon: hackathonId,
    name: name.trim(),
    leader: user._id,
    members: [
      {
        user: user._id,
        role: 'Team Leader',
        joinedAt: new Date(),
      },
    ],
    problemStatement: problemStatementId || null,
    status: 'registered',
  });

  // Increment totalTeams
  await Hackathon.updateOne({ _id: hackathonId }, { $inc: { totalTeams: 1 } });

  // Send confirmation notification
  notificationService.create({
    recipient: user._id,
    type: 'hackathon_registered',
    priority: 'medium',
    title: `Team Formed: ${team.name}`,
    body: `You created team "${team.name}" for ${hackathon.title}. Share invite code ${team.inviteCode} with teammates.`,
    link: `/hackathons/${hackathonId}/teams/${team._id}`,
  }).catch((e) => logger.warn(`Notification error: ${e.message}`));

  return team.populate('members.user', 'firstName lastName email avatar');
};

exports.joinTeam = async (hackathonId, inviteCode, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const now = new Date();
  if (now > new Date(hackathon.registrationDeadline)) {
    throw ApiError.badRequest('Registration window has closed.');
  }

  // Ensure user is not already in any team for this hackathon
  const existingTeam = await HackathonTeam.findOne({
    hackathon: hackathonId,
    'members.user': user._id,
  });
  if (existingTeam) {
    throw ApiError.badRequest('You are already part of a team in this hackathon.');
  }

  const team = await HackathonTeam.findOne({
    hackathon: hackathonId,
    inviteCode: inviteCode.trim().toUpperCase(),
  });
  if (!team) {
    throw ApiError.notFound('Invalid invite code or team not found.');
  }

  if (team.members.length >= hackathon.maxTeamSize) {
    throw ApiError.badRequest(`This team has reached maximum capacity (${hackathon.maxTeamSize} members).`);
  }

  team.members.push({
    user: user._id,
    role: 'Member',
    joinedAt: new Date(),
  });
  await team.save();

  // Notify team leader
  notificationService.create({
    recipient: team.leader,
    type: 'team_invite',
    priority: 'medium',
    title: `New Teammate Joined: ${team.name}`,
    body: `${user.firstName} ${user.lastName} has joined your hackathon team.`,
    link: `/hackathons/${hackathonId}/teams/${team._id}`,
  }).catch((e) => logger.warn(`Leader notify error: ${e.message}`));

  return team.populate('members.user', 'firstName lastName email avatar');
};

exports.selectProblemStatement = async (hackathonId, teamId, problemStatementId, user) => {
  const team = await HackathonTeam.findOne({ _id: teamId, hackathon: hackathonId });
  if (!team) throw ApiError.notFound('Team not found.');

  const isMember = team.members.some((m) => m.user.toString() === user._id.toString());
  if (!isMember) throw ApiError.forbidden('Only team members can select a problem statement.');

  const problem = await ProblemStatement.findOne({ _id: problemStatementId, hackathon: hackathonId });
  if (!problem) throw ApiError.notFound('Problem statement not found.');

  team.problemStatement = problemStatementId;
  await team.save();

  return team.populate('problemStatement');
};

exports.getTeamById = async (teamId, currentUser = null) => {
  const team = await HackathonTeam.findById(teamId)
    .populate('hackathon', 'title status submissionDeadline judgingDeadline minTeamSize maxTeamSize')
    .populate('members.user', 'firstName lastName email avatar role')
    .populate('problemStatement')
    .lean();

  if (!team) throw ApiError.notFound('Team not found.');

  const submission = await HackathonSubmission.findOne({ team: teamId }).lean();
  return { ...team, submission };
};

exports.getMyTeam = async (hackathonId, user) => {
  const team = await HackathonTeam.findOne({
    hackathon: hackathonId,
    'members.user': user._id,
  })
    .populate('members.user', 'firstName lastName email avatar role')
    .populate('problemStatement')
    .lean();

  if (!team) return null;
  const submission = await HackathonSubmission.findOne({ team: team._id }).lean();
  return { ...team, submission };
};

// -------------------------------------------------------------
// 4. SUBMISSIONS & DEADLINE LOCK
// -------------------------------------------------------------

exports.createOrUpdateSubmission = async (hackathonId, data, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  // Find user's team
  const team = await HackathonTeam.findOne({
    hackathon: hackathonId,
    'members.user': user._id,
  });
  if (!team) {
    throw ApiError.forbidden('You must belong to a registered team to submit a project.');
  }

  // DEADLINE LOCK ENFORCEMENT
  const now = new Date();
  if (now > new Date(hackathon.submissionDeadline)) {
    throw ApiError.badRequest('Submission deadline has passed. Submissions are strictly locked.');
  }

  const {
    projectTitle,
    tagline,
    description,
    techStack = [],
    repositoryUrl,
    liveDemoUrl,
    videoDemoUrl,
    presentationUrl,
    attachments = [],
  } = data;

  if (!projectTitle || !description || !repositoryUrl) {
    throw ApiError.badRequest('Project title, description, and repository URL are required.');
  }

  let submission = await HackathonSubmission.findOne({ team: team._id });
  let isNew = false;

  if (submission) {
    submission.projectTitle = projectTitle.trim();
    submission.tagline = tagline ? tagline.trim() : submission.tagline;
    submission.description = description.trim();
    submission.techStack = Array.isArray(techStack) ? techStack : [];
    submission.repositoryUrl = repositoryUrl.trim();
    submission.liveDemoUrl = liveDemoUrl ? liveDemoUrl.trim() : '';
    submission.videoDemoUrl = videoDemoUrl ? videoDemoUrl.trim() : '';
    submission.presentationUrl = presentationUrl ? presentationUrl.trim() : '';
    submission.attachments = attachments;
    submission.problemStatement = team.problemStatement || submission.problemStatement;
    submission.submittedAt = now;
    await submission.save();
  } else {
    isNew = true;
    submission = await HackathonSubmission.create({
      hackathon: hackathonId,
      team: team._id,
      problemStatement: team.problemStatement,
      projectTitle: projectTitle.trim(),
      tagline: tagline ? tagline.trim() : '',
      description: description.trim(),
      techStack: Array.isArray(techStack) ? techStack : [],
      repositoryUrl: repositoryUrl.trim(),
      liveDemoUrl: liveDemoUrl ? liveDemoUrl.trim() : '',
      videoDemoUrl: videoDemoUrl ? videoDemoUrl.trim() : '',
      presentationUrl: presentationUrl ? presentationUrl.trim() : '',
      attachments,
      submittedBy: user._id,
      submittedAt: now,
      status: 'submitted',
    });

    team.status = 'submitted';
    await team.save();
    await Hackathon.updateOne({ _id: hackathonId }, { $inc: { totalSubmissions: 1 } });
  }

  // Notify team members of successful submission
  team.members.forEach((m) => {
    notificationService.create({
      recipient: m.user,
      type: 'hackathon_submission',
      priority: 'high',
      title: `Submission Received: ${submission.projectTitle}`,
      body: `Your project "${submission.projectTitle}" has been successfully submitted for ${hackathon.title}.`,
      link: `/hackathons/${hackathonId}`,
    }).catch((e) => logger.warn(`Submission notify failed: ${e.message}`));
  });

  return submission;
};

exports.listSubmissions = async (hackathonId, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  const isJudge = (hackathon.judges || []).some((j) => j.toString() === user._id.toString());

  // Privacy rule: Only organizer, admin, judges, or if results are published can list all submissions
  if (!isOrganizer && !isAdmin && !isJudge && !hackathon.isResultsPublished) {
    throw ApiError.forbidden('Submissions are hidden until the judging phase or results reveal.');
  }

  const submissions = await HackathonSubmission.find({ hackathon: hackathonId })
    .populate('team', 'name leader members')
    .populate('problemStatement', 'title track')
    .populate('submittedBy', 'firstName lastName email')
    .sort({ averageScore: -1, submittedAt: 1 })
    .lean();

  return submissions;
};

// -------------------------------------------------------------
// 5. JUDGING & EVALUATION
// -------------------------------------------------------------

exports.submitJudgeEvaluation = async (hackathonId, submissionId, data, judgeUser) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isJudge = (hackathon.judges || []).some((j) => j.toString() === judgeUser._id.toString());
  const isOrganizer = hackathon.organizer.toString() === judgeUser._id.toString();
  const isAdmin = judgeUser.role === 'super_admin';

  if (!isJudge && !isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only assigned judges or organizers can evaluate submissions.');
  }

  const submission = await HackathonSubmission.findById(submissionId);
  if (!submission) throw ApiError.notFound('Submission not found.');

  const { scores = [], feedback = '', strengths = '', areasOfImprovement = '' } = data;

  // Calculate weighted total score
  let totalScore = 0;
  const processedScores = scores.map((s) => {
    const rawScore = Math.max(0, Math.min(Number(s.score) || 0, s.maxScore || 10));
    totalScore += rawScore * ((s.weight || 25) / 100);
    return {
      criterionName: s.criterionName,
      score: rawScore,
      maxScore: s.maxScore || 10,
      weight: s.weight || 25,
    };
  });

  const evaluation = await JudgeEvaluation.findOneAndUpdate(
    { submission: submissionId, judge: judgeUser._id },
    {
      $set: {
        hackathon: hackathonId,
        team: submission.team,
        scores: processedScores,
        totalScore: Math.round(totalScore * 10) / 10,
        feedback: feedback.trim(),
        strengths: strengths.trim(),
        areasOfImprovement: areasOfImprovement.trim(),
        isFinalized: true,
      },
    },
    { upsert: true, new: true }
  );

  // Recalculate average score for this submission
  const allEvals = await JudgeEvaluation.find({ submission: submissionId, isFinalized: true });
  const sumScores = allEvals.reduce((acc, ev) => acc + ev.totalScore, 0);
  const avg = Math.round((sumScores / allEvals.length) * 10) / 10;

  submission.averageScore = avg;
  submission.totalScore = sumScores;
  submission.evaluationsCount = allEvals.length;
  submission.status = 'evaluated';
  await submission.save();

  return evaluation;
};

exports.getJudgeEvaluationsForSubmission = async (hackathonId, submissionId, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';

  // JUDGE ISOLATION: A judge only sees their own evaluation unless results are published or user is organizer
  const filter = { hackathon: hackathonId, submission: submissionId };
  if (!isOrganizer && !isAdmin && !hackathon.isResultsPublished) {
    filter.judge = user._id;
  }

  const evals = await JudgeEvaluation.find(filter)
    .populate('judge', 'firstName lastName email avatar role')
    .lean();

  return evals;
};

// -------------------------------------------------------------
// 6. LEADERBOARD & RESULTS
// -------------------------------------------------------------

exports.getLeaderboard = async (hackathonId, user = null) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = user && (hackathon.organizer.toString() === user._id.toString() || user.role === 'super_admin');
  const isJudge = user && (hackathon.judges || []).some((j) => j.toString() === user._id.toString());

  // If results not published and not organizer/judge, return teaser
  if (!hackathon.isResultsPublished && !isOrganizer && !isJudge) {
    return {
      isPublished: false,
      message: 'Judging is currently underway. Final rankings will be unveiled soon!',
      standings: [],
    };
  }

  const submissions = await HackathonSubmission.find({ hackathon: hackathonId })
    .populate({
      path: 'team',
      select: 'name leader members',
      populate: { path: 'members.user', select: 'firstName lastName avatar' },
    })
    .populate('problemStatement', 'title track')
    .sort({ averageScore: -1, evaluationsCount: -1, submittedAt: 1 })
    .lean();

  const standings = submissions.map((sub, index) => ({
    rank: sub.rank || index + 1,
    teamName: sub.team?.name || 'Anonymous Team',
    projectTitle: sub.projectTitle,
    tagline: sub.tagline,
    track: sub.problemStatement?.track || 'General',
    averageScore: sub.averageScore,
    totalScore: sub.totalScore,
    evaluationsCount: sub.evaluationsCount,
    prizeWon: sub.prizeWon || (index === 0 ? '1st Place Winner' : index === 1 ? '2nd Place Runner-Up' : index === 2 ? '3rd Place Runner-Up' : null),
    repositoryUrl: sub.repositoryUrl,
    liveDemoUrl: sub.liveDemoUrl,
    videoDemoUrl: sub.videoDemoUrl,
    members: sub.team?.members?.map((m) => m.user) || [],
  }));

  return {
    isPublished: hackathon.isResultsPublished,
    standings,
  };
};

exports.publishResults = async (hackathonId, resultsData = {}, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only organizer or admin can publish hackathon results.');
  }

  // Fetch sorted submissions
  const submissions = await HackathonSubmission.find({ hackathon: hackathonId })
    .populate('team')
    .sort({ averageScore: -1, submittedAt: 1 });

  // Assign ranks
  for (let i = 0; i < submissions.length; i++) {
    const rank = i + 1;
    submissions[i].rank = rank;
    if (rank === 1) {
      submissions[i].status = 'winner';
      submissions[i].prizeWon = hackathon.prizePool?.breakdown?.[0]?.prize || 'Grand Winner';
    } else if (rank === 2) {
      submissions[i].status = 'winner';
      submissions[i].prizeWon = hackathon.prizePool?.breakdown?.[1]?.prize || '1st Runner Up';
    } else if (rank === 3) {
      submissions[i].status = 'winner';
      submissions[i].prizeWon = hackathon.prizePool?.breakdown?.[2]?.prize || '2nd Runner Up';
    } else if (rank <= 10) {
      submissions[i].status = 'finalist';
    }
    await submissions[i].save();
  }

  hackathon.isResultsPublished = true;
  hackathon.status = 'completed';
  await hackathon.save();

  // Notify all teams in this hackathon
  const teams = await HackathonTeam.find({ hackathon: hackathonId }).lean();
  teams.forEach((tm) => {
    tm.members.forEach((mem) => {
      notificationService.create({
        recipient: mem.user,
        type: 'hackathon_results',
        priority: 'high',
        title: `Results Published: ${hackathon.title}`,
        body: `Official rankings and winners for ${hackathon.title} are now live! Check out the leaderboard.`,
        link: `/hackathons/${hackathon._id}/leaderboard`,
      }).catch((e) => logger.warn(`Result notify error: ${e.message}`));
    });
  });

  return { message: 'Results successfully published to the leaderboard!' };
};

// -------------------------------------------------------------
// 7. CERTIFICATES GENERATION
// -------------------------------------------------------------

exports.issueHackathonCertificates = async (hackathonId, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw ApiError.notFound('Hackathon not found.');

  const isOrganizer = hackathon.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only organizer or admin can issue hackathon certificates.');
  }

  const submissions = await HackathonSubmission.find({ hackathon: hackathonId })
    .populate('team')
    .lean();

  let issuedCount = 0;
  for (const sub of submissions) {
    if (!sub.team || !sub.team.members) continue;

    const isWinner = sub.rank && sub.rank <= 3;
    const certType = isWinner ? 'hackathon_winner' : 'hackathon_participation';
    const certTitle = isWinner
      ? `Winner Certificate (Rank ${sub.rank}): ${hackathon.title}`
      : `Participation Certificate: ${hackathon.title}`;

    for (const member of sub.team.members) {
      try {
        await certificateService.issueCertificate(
          {
            userId: member.user,
            type: certType,
            title: certTitle,
            issuer: `${user.firstName || 'Hackathon'} ${user.lastName || 'Organizer'}`,
            organization: 'Prashikshan Platform',
            skills: hackathon.tags && hackathon.tags.length > 0 ? hackathon.tags : ['Hackathon', 'FullStack'],
            description: `Awarded for active participation and project submission "${sub.projectTitle}" in ${hackathon.title}.`,
          },
          user
        );
        issuedCount++;
      } catch (err) {
        logger.error(`Cert error for member ${member.user}: ${err.message}`);
      }
    }
  }

  return {
    message: `Generated and dispatched ${issuedCount} hackathon credentials.`,
    issuedCount,
  };
};
