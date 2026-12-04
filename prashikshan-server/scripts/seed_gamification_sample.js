require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const College = require('../src/models/College');
const Badge = require('../src/models/Badge');
const Challenge = require('../src/models/Challenge');
const GamificationProfile = require('../src/models/GamificationProfile');
const UserBadge = require('../src/models/UserBadge');
const UserChallenge = require('../src/models/UserChallenge');
const GamificationEvent = require('../src/models/GamificationEvent');

const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/prashikshan_client_test';

const SAMPLE_BADGES = [
  {
    code: 'streak_3',
    name: 'Consistency Kickstart',
    description: 'Maintained a 3-day daily learning streak on Prashikshan.',
    icon: 'flame',
    category: 'streak',
    tier: 'bronze',
    xpReward: 50,
    criteria: { metric: 'daily_streak', count: 3 },
  },
  {
    code: 'streak_7',
    name: 'Unstoppable Momentum',
    description: 'Maintained an unbroken 7-day daily learning streak.',
    icon: 'zap',
    category: 'streak',
    tier: 'silver',
    xpReward: 120,
    criteria: { metric: 'daily_streak', count: 7 },
  },
  {
    code: 'streak_30',
    name: 'Habit Champion',
    description: 'Logged in and engaged with the platform for 30 consecutive days.',
    icon: 'crown',
    category: 'streak',
    tier: 'gold',
    xpReward: 500,
    criteria: { metric: 'daily_streak', count: 30 },
  },
  {
    code: 'course_starter',
    name: 'Curious Mind',
    description: 'Completed your first full course and certified assessment.',
    icon: 'book-open',
    category: 'learning',
    tier: 'bronze',
    xpReward: 75,
    criteria: { metric: 'courses_completed', count: 1 },
  },
  {
    code: 'course_master',
    name: 'Polymath Scholar',
    description: 'Completed 5 specialized tech skill tracks across the catalog.',
    icon: 'award',
    category: 'learning',
    tier: 'gold',
    xpReward: 350,
    criteria: { metric: 'courses_completed', count: 5 },
  },
  {
    code: 'project_builder',
    name: 'Full Stack Architect',
    description: 'Submitted and completed a verified live industry capstone project.',
    icon: 'folder-kanban',
    category: 'projects',
    tier: 'silver',
    xpReward: 200,
    criteria: { metric: 'projects_submitted', count: 1 },
  },
  {
    code: 'forum_voice',
    name: 'Community Contributor',
    description: 'Shared technical solutions and asked constructive questions in Forums.',
    icon: 'message-square',
    category: 'community',
    tier: 'bronze',
    xpReward: 60,
    criteria: { metric: 'forum_replies', count: 5 },
  },
  {
    code: 'forum_solution',
    name: 'Accepted Expert',
    description: 'Had 3 technical answers marked as the verified Accepted Solution.',
    icon: 'check-circle-2',
    category: 'community',
    tier: 'gold',
    xpReward: 300,
    criteria: { metric: 'answers_accepted', count: 3 },
  },
  {
    code: 'hackathon_innovator',
    name: 'Hackathon Finalist',
    description: 'Successfully submitted an end-to-end prototype in a hackathon event.',
    icon: 'trophy',
    category: 'hackathons',
    tier: 'platinum',
    xpReward: 450,
    criteria: { metric: 'hackathons_submitted', count: 1 },
  },
  {
    code: 'xp_500',
    name: 'XP Explorer',
    description: 'Earned 500 total XP milestone across the Prashikshan platform.',
    icon: 'sparkles',
    category: 'general',
    tier: 'bronze',
    xpReward: 100,
    criteria: { metric: 'total_xp', count: 500 },
  },
  {
    code: 'xp_2000',
    name: 'XP Titan',
    description: 'Surpassed 2,000 total XP milestone demonstrating leadership.',
    icon: 'star',
    category: 'general',
    tier: 'diamond',
    xpReward: 600,
    criteria: { metric: 'total_xp', count: 2000 },
  },
];

const SAMPLE_CHALLENGES = [
  {
    code: 'daily_platform_checkin',
    title: 'Daily Check-in & Warmup',
    description: 'Claim your daily platform check-in streak reward today.',
    category: 'streak',
    type: 'daily',
    xpReward: 35,
    targetMetric: 'daily_checkin',
    targetCount: 1,
  },
  {
    code: 'weekly_forum_helper',
    title: 'Forum Problem Solver',
    description: 'Post at least 2 constructive answers or questions in community forums.',
    category: 'community',
    type: 'weekly',
    xpReward: 120,
    targetMetric: 'forum_question_asked',
    targetCount: 2,
  },
  {
    code: 'weekly_project_push',
    title: 'Capstone Sprint',
    description: 'Submit an assignment or project milestone to your live workspace.',
    category: 'projects',
    type: 'weekly',
    xpReward: 250,
    targetMetric: 'project_submitted',
    targetCount: 1,
  },
  {
    code: 'milestone_course_completion',
    title: 'Course Mastery Quest',
    description: 'Complete 3 complete certified courses on the learning dashboard.',
    category: 'learning',
    type: 'milestone',
    xpReward: 400,
    targetMetric: 'course_completed',
    targetCount: 3,
  },
];

async function seedGamification() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for Gamification seeding...');

  // 1. Seed Badges
  console.log('Seeding badges catalogue...');
  for (const bData of SAMPLE_BADGES) {
    await Badge.findOneAndUpdate({ code: bData.code }, bData, { upsert: true, new: true });
  }

  // 2. Seed Challenges
  console.log('Seeding active challenges...');
  for (const chData of SAMPLE_CHALLENGES) {
    await Challenge.findOneAndUpdate({ code: chData.code }, chData, { upsert: true, new: true });
  }

  // 3. Populate Gamification Profiles for existing users
  const users = await User.find({ role: { $in: ['student', 'mentor', 'alumni'] } }).limit(10);
  const college = await College.findOne();

  const xpValues = [3450, 2890, 2150, 1850, 1420, 980, 750, 520, 310, 150];

  console.log(`Setting up gamification profiles for ${users.length} users...`);
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    const totalXP = xpValues[i] || 200;

    let profile = await GamificationProfile.findOne({ user: user._id });
    if (!profile) {
      profile = new GamificationProfile({
        user: user._id,
        college: user.college || college?._id || null,
      });
    }

    profile.totalXP = totalXP;
    profile.weeklyXP = Math.round(totalXP * 0.25);
    profile.monthlyXP = Math.round(totalXP * 0.65);
    profile.currentStreak = Math.min(14, (i % 8) + 1);
    profile.longestStreak = profile.currentStreak + 3;
    profile.lastActiveDate = new Date();

    if (totalXP >= 2800) profile.title = 'Community Mentor';
    else if (totalXP >= 1800) profile.title = 'Project Specialist';
    else if (totalXP >= 1100) profile.title = 'Tech Contributor';
    else if (totalXP >= 600) profile.title = 'Code Apprentice';
    else profile.title = 'Junior Explorer';

    await profile.save();

    // Award initial sample badges for top 3 users
    if (i < 3) {
      const badge1 = await Badge.findOne({ code: 'streak_3' });
      const badge2 = await Badge.findOne({ code: 'course_starter' });
      const badge3 = await Badge.findOne({ code: 'xp_500' });

      if (badge1) await UserBadge.findOneAndUpdate({ user: user._id, badge: badge1._id }, { unlockedAt: new Date() }, { upsert: true });
      if (badge2) await UserBadge.findOneAndUpdate({ user: user._id, badge: badge2._id }, { unlockedAt: new Date() }, { upsert: true });
      if (badge3) await UserBadge.findOneAndUpdate({ user: user._id, badge: badge3._id }, { unlockedAt: new Date() }, { upsert: true });
    }
  }

  console.log('Gamification sample data seeded successfully!');
  await mongoose.disconnect();
}

seedGamification().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
