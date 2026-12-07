const gamificationService = require('./gamification.service');
const ApiResponse = require('../../shared/apiResponse');

exports.getProfile = async (req, res, next) => {
  try {
    const profile = await gamificationService.getOrCreateProfile(req.user.id);
    return ApiResponse.ok(res, profile, 'Gamification profile retrieved');
  } catch (err) {
    next(err);
  }
};

exports.claimDailyCheckin = async (req, res, next) => {
  try {
    const result = await gamificationService.claimDailyCheckin(req.user.id);
    return ApiResponse.ok(res, result, result.alreadyClaimed ? 'Already checked in' : 'Daily check-in claimed');
  } catch (err) {
    next(err);
  }
};

exports.listBadges = async (req, res, next) => {
  try {
    const badges = await gamificationService.listBadges(req.user.id);
    return ApiResponse.ok(res, badges, 'Badges retrieved');
  } catch (err) {
    next(err);
  }
};

exports.createBadge = async (req, res, next) => {
  try {
    const badge = await gamificationService.createBadge(req.user.role, req.body);
    return ApiResponse.created(res, badge, 'Badge created successfully');
  } catch (err) {
    next(err);
  }
};

exports.listChallenges = async (req, res, next) => {
  try {
    const challenges = await gamificationService.listChallenges(req.user.id);
    return ApiResponse.ok(res, challenges, 'Challenges retrieved');
  } catch (err) {
    next(err);
  }
};

exports.claimChallenge = async (req, res, next) => {
  try {
    const result = await gamificationService.claimChallenge(req.user.id, req.params.id);
    return ApiResponse.ok(res, result, 'Challenge reward claimed successfully');
  } catch (err) {
    next(err);
  }
};

exports.getLeaderboard = async (req, res, next) => {
  try {
    const { timeframe, scope, page, limit } = req.query;
    const collegeId = scope === 'college' ? req.user.college : null;
    const result = await gamificationService.getLeaderboard({
      timeframe,
      scope,
      collegeId,
      page,
      limit,
    });
    return ApiResponse.ok(res, result.leaderboard, 'Leaderboard retrieved', result.pagination);
  } catch (err) {
    next(err);
  }
};

exports.recordActivityEvent = async (req, res, next) => {
  try {
    const { eventType, entityId, metadata } = req.body;
    const result = await gamificationService.processActivityEvent(req.user.id, {
      eventType,
      entityId,
      metadata,
    });
    return ApiResponse.ok(res, result, result.granted ? 'Activity reward processed' : 'Activity already rewarded');
  } catch (err) {
    next(err);
  }
};
