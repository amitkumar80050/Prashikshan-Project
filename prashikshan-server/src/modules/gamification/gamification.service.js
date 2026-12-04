const GamificationProfile = require('../../models/GamificationProfile');
const Badge = require('../../models/Badge');
const UserBadge = require('../../models/UserBadge');
const Challenge = require('../../models/Challenge');
const UserChallenge = require('../../models/UserChallenge');
const GamificationEvent = require('../../models/GamificationEvent');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');

const LEVEL_THRESHOLDS = [
  { level: 1, minXP: 0, title: 'Novice Learner' },
  { level: 2, minXP: 250, title: 'Junior Explorer' },
  { level: 3, minXP: 600, title: 'Code Apprentice' },
  { level: 4, minXP: 1100, title: 'Tech Contributor' },
  { level: 5, minXP: 1800, title: 'Project Specialist' },
  { level: 6, minXP: 2800, title: 'Community Mentor' },
  { level: 7, minXP: 4500, title: 'Engineering Master' },
  { level: 8, minXP: 7000, title: 'Prashikshan Legend' },
];

const BASE_XP_MAP = {
  daily_checkin: 25,
  course_completed: 150,
  project_submitted: 200,
  forum_question_asked: 20,
  forum_answer_accepted: 100,
  hackathon_joined: 50,
  hackathon_submitted: 250,
  mentorship_session: 75,
  challenge_claimed: 50,
};

function calculateLevelInfo(totalXP = 0) {
  let current = LEVEL_THRESHOLDS[0];
  let next = LEVEL_THRESHOLDS[1];

  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVEL_THRESHOLDS[i].minXP) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] || null;
      break;
    }
  }

  let progressPercent = 100;
  let nextLevelXP = current.minXP;

  if (next) {
    const range = next.minXP - current.minXP;
    const currentProgress = totalXP - current.minXP;
    progressPercent = Math.min(100, Math.max(0, Math.round((currentProgress / range) * 100)));
    nextLevelXP = next.minXP;
  }

  return {
    level: current.level,
    title: current.title,
    currentLevelMinXP: current.minXP,
    nextLevelXP,
    progressPercent,
  };
}

// -------------------------------------------------------------
// Profile & Progress
// -------------------------------------------------------------
exports.getOrCreateProfile = async (userId) => {
  let profile = await GamificationProfile.findOne({ user: userId });

  if (!profile) {
    const user = await User.findById(userId);
    profile = await GamificationProfile.create({
      user: userId,
      college: user?.college || null,
      totalXP: 0,
      level: 1,
      currentStreak: 0,
      longestStreak: 0,
      badgesCount: 0,
    });
  }

  const levelInfo = calculateLevelInfo(profile.totalXP);

  // Dynamic global rank
  const rank =
    (await GamificationProfile.countDocuments({ totalXP: { $gt: profile.totalXP } })) + 1;

  const badgesCount = await UserBadge.countDocuments({ user: userId });

  // Update title & badges count if drifted
  if (profile.title !== levelInfo.title || profile.badgesCount !== badgesCount) {
    profile.title = levelInfo.title;
    profile.level = levelInfo.level;
    profile.badgesCount = badgesCount;
    await profile.save();
  }

  return {
    ...profile.toObject(),
    ...levelInfo,
    rank,
    badgesCount,
  };
};

// -------------------------------------------------------------
// Idempotent Event Rules Engine
// -------------------------------------------------------------
exports.processActivityEvent = async (userId, { eventType, entityId, metadata = {} }) => {
  if (!eventType || !entityId) {
    throw ApiError.badRequest('eventType and entityId are required');
  }

  const normalizedEntityId = String(entityId);

  // Check existing event to ensure strict idempotency (Acceptance criteria)
  const existing = await GamificationEvent.findOne({
    user: userId,
    eventType,
    entityId: normalizedEntityId,
  });

  if (existing) {
    return {
      granted: false,
      duplicate: true,
      message: 'Event already rewarded',
      xpAwarded: 0,
    };
  }

  const xpAwarded = metadata.xp || BASE_XP_MAP[eventType] || 25;

  let eventRecord;
  try {
    eventRecord = await GamificationEvent.create({
      user: userId,
      eventType,
      entityId: normalizedEntityId,
      xpAwarded,
      metadata,
    });
  } catch (err) {
    // Catch E11000 duplicate race condition gracefully
    if (err.code === 11000) {
      return {
        granted: false,
        duplicate: true,
        message: 'Event already rewarded',
        xpAwarded: 0,
      };
    }
    throw err;
  }

  // Update Gamification Profile atomically
  let profile = await GamificationProfile.findOne({ user: userId });
  if (!profile) {
    const user = await User.findById(userId);
    profile = await GamificationProfile.create({
      user: userId,
      college: user?.college || null,
      totalXP: 0,
    });
  }

  profile.totalXP += xpAwarded;
  profile.weeklyXP += xpAwarded;
  profile.monthlyXP += xpAwarded;

  const levelInfo = calculateLevelInfo(profile.totalXP);
  profile.level = levelInfo.level;
  profile.title = levelInfo.title;
  await profile.save();

  // Update matching challenges
  await exports.updateChallengeProgressForEvent(userId, eventType);

  // Check eligible milestone badges
  await exports.checkMilestoneBadges(userId, profile);

  return {
    granted: true,
    duplicate: false,
    xpAwarded,
    newTotalXP: profile.totalXP,
    newLevel: profile.level,
    title: profile.title,
  };
};

// -------------------------------------------------------------
// Daily Check-in & Streaks
// -------------------------------------------------------------
exports.claimDailyCheckin = async (userId) => {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10); // YYYY-MM-DD

  const result = await exports.processActivityEvent(userId, {
    eventType: 'daily_checkin',
    entityId: todayStr,
    metadata: { checkinDate: todayStr },
  });

  if (result.duplicate) {
    return {
      success: true,
      alreadyClaimed: true,
      message: 'You have already claimed your daily check-in reward today!',
    };
  }

  // Calculate Streak Continuity
  const profile = await GamificationProfile.findOne({ user: userId });
  const lastActive = profile.lastActiveDate ? new Date(profile.lastActiveDate) : null;

  if (lastActive) {
    const diffMs = now.getTime() - lastActive.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Checked in yesterday -> streak increments!
      profile.currentStreak += 1;
    } else if (diffDays > 1) {
      // Missed a day -> reset streak to 1
      profile.currentStreak = 1;
    }
    // If diffDays === 0, keep currentStreak
  } else {
    profile.currentStreak = 1;
  }

  profile.longestStreak = Math.max(profile.longestStreak, profile.currentStreak);
  profile.lastActiveDate = now;
  await profile.save();

  // Check streak badges (e.g. 3-day, 7-day)
  await exports.checkStreakBadges(userId, profile.currentStreak);

  return {
    success: true,
    alreadyClaimed: false,
    xpAwarded: result.xpAwarded,
    currentStreak: profile.currentStreak,
    longestStreak: profile.longestStreak,
    newTotalXP: profile.totalXP,
  };
};

// -------------------------------------------------------------
// Badges Management
// -------------------------------------------------------------
exports.listBadges = async (userId) => {
  const [allBadges, userUnlocked] = await Promise.all([
    Badge.find({ isActive: true }).sort({ tier: 1, xpReward: 1 }).lean(),
    UserBadge.find({ user: userId }).lean(),
  ]);

  const unlockedMap = {};
  userUnlocked.forEach((ub) => {
    unlockedMap[String(ub.badge)] = ub.unlockedAt;
  });

  return allBadges.map((b) => ({
    ...b,
    isUnlocked: Boolean(unlockedMap[String(b._id)]),
    unlockedAt: unlockedMap[String(b._id)] || null,
  }));
};

exports.createBadge = async (actorRole, badgeData) => {
  if (!['super_admin', 'college_admin'].includes(actorRole)) {
    throw ApiError.forbidden('Admin privileges required to manage badges');
  }
  return Badge.create(badgeData);
};

exports.awardBadge = async (userId, badgeCode) => {
  const badge = await Badge.findOne({ code: badgeCode, isActive: true });
  if (!badge) return null;

  const existing = await UserBadge.findOne({ user: userId, badge: badge._id });
  if (existing) return existing;

  const userBadge = await UserBadge.create({
    user: userId,
    badge: badge._id,
    unlockedAt: new Date(),
  });

  // Award badge XP reward
  await exports.processActivityEvent(userId, {
    eventType: 'badge_unlocked',
    entityId: String(badge._id),
    metadata: { xp: badge.xpReward, badgeCode },
  });

  // Increment badgesCount on profile
  await GamificationProfile.findOneAndUpdate(
    { user: userId },
    { $inc: { badgesCount: 1 } },
    { upsert: true }
  );

  // Send Notification
  await notificationService.create({
    recipient: userId,
    type: 'system',
    title: `Badge Unlocked: ${badge.name}!`,
    body: `Congratulations! You just earned the "${badge.name}" badge (+${badge.xpReward} XP).`,
    link: '/gamification/badges',
    priority: 'high',
  }).catch(() => {});

  return userBadge;
};

exports.checkStreakBadges = async (userId, currentStreak) => {
  if (currentStreak >= 3) await exports.awardBadge(userId, 'streak_3');
  if (currentStreak >= 7) await exports.awardBadge(userId, 'streak_7');
  if (currentStreak >= 30) await exports.awardBadge(userId, 'streak_30');
};

exports.checkMilestoneBadges = async (userId, profile) => {
  if (profile.totalXP >= 500) await exports.awardBadge(userId, 'xp_500');
  if (profile.totalXP >= 2000) await exports.awardBadge(userId, 'xp_2000');
};

// -------------------------------------------------------------
// Challenges Management
// -------------------------------------------------------------
exports.listChallenges = async (userId) => {
  const [activeChallenges, userProgress] = await Promise.all([
    Challenge.find({ isActive: true })
      .populate('badgeReward', 'name icon tier')
      .sort({ type: 1, xpReward: 1 })
      .lean(),
    UserChallenge.find({ user: userId }).lean(),
  ]);

  const progressMap = {};
  userProgress.forEach((up) => {
    progressMap[String(up.challenge)] = up;
  });

  return activeChallenges.map((ch) => {
    const record = progressMap[String(ch._id)];
    const currentProgress = record ? record.currentProgress : 0;
    const isCompleted = record ? record.isCompleted : currentProgress >= ch.targetCount;
    const isClaimed = record ? record.isClaimed : false;

    return {
      ...ch,
      currentProgress: Math.min(ch.targetCount, currentProgress),
      isCompleted,
      isClaimed,
      progressPercent: Math.min(100, Math.round((currentProgress / ch.targetCount) * 100)),
    };
  });
};

exports.claimChallenge = async (userId, challengeId) => {
  const challenge = await Challenge.findById(challengeId);
  if (!challenge || !challenge.isActive) {
    throw ApiError.notFound('Challenge not found or expired');
  }

  let userChallenge = await UserChallenge.findOne({ user: userId, challenge: challengeId });
  if (!userChallenge) {
    // If not tracked yet, check if eligible
    userChallenge = await UserChallenge.create({
      user: userId,
      challenge: challengeId,
      currentProgress: challenge.targetCount,
      isCompleted: true,
      completedAt: new Date(),
    });
  }

  if (userChallenge.isClaimed) {
    throw ApiError.badRequest('Challenge reward has already been claimed');
  }

  if (userChallenge.currentProgress < challenge.targetCount) {
    throw ApiError.badRequest(
      `Challenge requirements not met (${userChallenge.currentProgress}/${challenge.targetCount})`
    );
  }

  userChallenge.isCompleted = true;
  userChallenge.isClaimed = true;
  userChallenge.claimedAt = new Date();
  await userChallenge.save();

  // Award Challenge XP
  await exports.processActivityEvent(userId, {
    eventType: 'challenge_claimed',
    entityId: String(challenge._id),
    metadata: { xp: challenge.xpReward, title: challenge.title },
  });

  // Award badge if linked
  if (challenge.badgeReward) {
    const badge = await Badge.findById(challenge.badgeReward);
    if (badge) await exports.awardBadge(userId, badge.code);
  }

  return {
    success: true,
    claimed: true,
    xpAwarded: challenge.xpReward,
  };
};

exports.updateChallengeProgressForEvent = async (userId, eventType) => {
  const matchingChallenges = await Challenge.find({
    isActive: true,
    targetMetric: eventType,
  });

  for (const ch of matchingChallenges) {
    let uc = await UserChallenge.findOne({ user: userId, challenge: ch._id });
    if (!uc) {
      uc = new UserChallenge({ user: userId, challenge: ch._id, currentProgress: 0 });
    }
    if (!uc.isCompleted) {
      uc.currentProgress += 1;
      if (uc.currentProgress >= ch.targetCount) {
        uc.isCompleted = true;
        uc.completedAt = new Date();

        // Notification
        await notificationService.create({
          recipient: userId,
          type: 'system',
          title: `Challenge Completed: ${ch.title}!`,
          body: `You completed "${ch.title}". Visit the challenges page to claim your +${ch.xpReward} XP!`,
          link: '/gamification/challenges',
          priority: 'medium',
        }).catch(() => {});
      }
      await uc.save();
    }
  }
};

// -------------------------------------------------------------
// Leaderboard
// -------------------------------------------------------------
exports.getLeaderboard = async ({
  timeframe = 'all_time',
  scope = 'global',
  collegeId = null,
  page = 1,
  limit = 20,
}) => {
  const query = {};
  if (scope === 'college' && collegeId) {
    query.college = collegeId;
  }

  let sortField = 'totalXP';
  if (timeframe === 'monthly') sortField = 'monthlyXP';
  else if (timeframe === 'weekly') sortField = 'weeklyXP';

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [profiles, total] = await Promise.all([
    GamificationProfile.find(query)
      .populate('user', 'firstName lastName email profile.avatar role')
      .populate('college', 'name code')
      .sort({ [sortField]: -1, createdAt: 1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    GamificationProfile.countDocuments(query),
  ]);

  const rankedProfiles = profiles.map((p, idx) => {
    const rank = (pageNum - 1) * limitNum + idx + 1;
    const levelInfo = calculateLevelInfo(p.totalXP);
    return {
      ...p,
      rank,
      ...levelInfo,
      score: p[sortField] || 0,
    };
  });

  return {
    leaderboard: rankedProfiles,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};
