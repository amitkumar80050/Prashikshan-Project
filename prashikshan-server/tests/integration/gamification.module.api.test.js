const request = require('supertest');
const app = require('../../src/app');
const GamificationProfile = require('../../src/models/GamificationProfile');
const Badge = require('../../src/models/Badge');
const UserBadge = require('../../src/models/UserBadge');
const Challenge = require('../../src/models/Challenge');
const UserChallenge = require('../../src/models/UserChallenge');
const GamificationEvent = require('../../src/models/GamificationEvent');
const College = require('../../src/models/College');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Gamification Module API (Module 34)', () => {
  it('covers XP progress, streaks, badges, challenges, leaderboard, and strictly prevents duplicate reward events', async () => {
    // 1. Setup Colleges & Users
    const college = await College.create({
      name: 'Indian Institute of Information Technology',
      code: 'IIIT-' + Date.now(),
      type: 'government',
    });

    const { user: student1 } = await createUser({
      role: 'student',
      firstName: 'Rohan',
      lastName: 'Mehra',
      college: college._id,
    });

    const { user: student2 } = await createUser({
      role: 'student',
      firstName: 'Simran',
      lastName: 'Kaur',
      college: college._id,
    });

    const { user: adminUser } = await createUser({
      role: 'super_admin',
      firstName: 'Platform',
      lastName: 'Admin',
    });

    // 2. Initial Profile check
    const profileRes = await request(app)
      .get('/api/v1/gamification/profile')
      .set('Authorization', authHeader(student1));

    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.totalXP).toBe(0);
    expect(profileRes.body.data.level).toBe(1);
    expect(profileRes.body.data.currentStreak).toBe(0);

    // 3. Daily Check-in & Streak
    // First daily check-in
    const checkin1 = await request(app)
      .post('/api/v1/gamification/daily-checkin')
      .set('Authorization', authHeader(student1));

    expect(checkin1.status).toBe(200);
    expect(checkin1.body.data.alreadyClaimed).toBe(false);
    expect(checkin1.body.data.xpAwarded).toBe(25);
    expect(checkin1.body.data.currentStreak).toBe(1);

    // Repeated check-in on the same day MUST NOT grant duplicate XP
    const checkinRepeat = await request(app)
      .post('/api/v1/gamification/daily-checkin')
      .set('Authorization', authHeader(student1));

    expect(checkinRepeat.status).toBe(200);
    expect(checkinRepeat.body.data.alreadyClaimed).toBe(true);

    // Verify profile XP is still exactly 25
    const profileAfterCheckin = await GamificationProfile.findOne({ user: student1._id });
    expect(profileAfterCheckin.totalXP).toBe(25);

    // 4. Activity Events & Strict Idempotency Check (Acceptance Criteria)
    // Award course completion event (course_101)
    const eventRes1 = await request(app)
      .post('/api/v1/gamification/events')
      .set('Authorization', authHeader(student1))
      .send({
        eventType: 'course_completed',
        entityId: 'course_react_advanced_101',
        metadata: { title: 'Advanced React Architecture' },
      });

    expect(eventRes1.status).toBe(200);
    expect(eventRes1.body.data.granted).toBe(true);
    expect(eventRes1.body.data.duplicate).toBe(false);
    expect(eventRes1.body.data.xpAwarded).toBe(150);
    expect(eventRes1.body.data.newTotalXP).toBe(175); // 25 + 150

    // Duplicate activity event with identical entityId MUST BE REJECTED (duplicate: true, no XP added)
    const eventDuplicate = await request(app)
      .post('/api/v1/gamification/events')
      .set('Authorization', authHeader(student1))
      .send({
        eventType: 'course_completed',
        entityId: 'course_react_advanced_101',
      });

    expect(eventDuplicate.status).toBe(200);
    expect(eventDuplicate.body.data.granted).toBe(false);
    expect(eventDuplicate.body.data.duplicate).toBe(true);
    expect(eventDuplicate.body.data.xpAwarded).toBe(0);

    // Verify total XP did not increase
    const profileAfterDup = await GamificationProfile.findOne({ user: student1._id });
    expect(profileAfterDup.totalXP).toBe(175);

    // 5. Admin Creates Badges & Checks Unlocked List
    const badgeRes = await request(app)
      .post('/api/v1/gamification/badges')
      .set('Authorization', authHeader(adminUser))
      .send({
        code: 'react_master',
        name: 'React Master',
        description: 'Complete high-level React engineering benchmarks',
        icon: 'code',
        category: 'learning',
        tier: 'silver',
        xpReward: 100,
        criteria: { metric: 'courses_completed', count: 1 },
      });

    expect(badgeRes.status).toBe(201);
    expect(badgeRes.body.data.code).toBe('react_master');

    const badgesListRes = await request(app)
      .get('/api/v1/gamification/badges')
      .set('Authorization', authHeader(student1));

    expect(badgesListRes.status).toBe(200);
    expect(badgesListRes.body.data.some((b) => b.code === 'react_master')).toBe(true);

    // 6. Challenges & Progress Claiming
    const challenge = await Challenge.create({
      code: 'weekly_project_hero',
      title: 'Submit a Live Project',
      description: 'Submit a live capstone project this week',
      category: 'projects',
      type: 'weekly',
      xpReward: 200,
      targetMetric: 'project_submitted',
      targetCount: 1,
    });

    // Student 1 triggers project_submitted event
    const projectEvent = await request(app)
      .post('/api/v1/gamification/events')
      .set('Authorization', authHeader(student1))
      .send({
        eventType: 'project_submitted',
        entityId: 'project_ecommerce_202',
      });
    expect(projectEvent.status).toBe(200);

    // List challenges to verify progress is tracked
    const challengesRes = await request(app)
      .get('/api/v1/gamification/challenges')
      .set('Authorization', authHeader(student1));

    expect(challengesRes.status).toBe(200);
    const userCh = challengesRes.body.data.find((c) => c.code === 'weekly_project_hero');
    expect(userCh).toBeDefined();
    expect(userCh.isCompleted).toBe(true);
    expect(userCh.isClaimed).toBe(false);

    // Claim challenge reward
    const claimRes = await request(app)
      .post(`/api/v1/gamification/challenges/${challenge._id}/claim`)
      .set('Authorization', authHeader(student1));

    expect(claimRes.status).toBe(200);
    expect(claimRes.body.data.claimed).toBe(true);
    expect(claimRes.body.data.xpAwarded).toBe(200);

    // Repeated claim is rejected
    const repeatClaimRes = await request(app)
      .post(`/api/v1/gamification/challenges/${challenge._id}/claim`)
      .set('Authorization', authHeader(student1));

    expect(repeatClaimRes.status).toBe(400);

    // 7. Student 2 earns XP to verify Leaderboard Rankings
    await request(app)
      .post('/api/v1/gamification/events')
      .set('Authorization', authHeader(student2))
      .send({
        eventType: 'hackathon_submitted',
        entityId: 'hackathon_submission_888',
        metadata: { xp: 1000 },
      });

    // Get Leaderboard
    const leaderboardRes = await request(app)
      .get('/api/v1/gamification/leaderboard?timeframe=all_time&scope=global')
      .set('Authorization', authHeader(student1));

    expect(leaderboardRes.status).toBe(200);
    const lb = leaderboardRes.body.data;
    expect(lb.length).toBeGreaterThanOrEqual(2);
    // Student 2 has 1000 XP -> Rank 1
    // Student 1 has ~575 XP -> Rank 2
    expect(String(lb[0].user._id)).toBe(String(student2._id));
    expect(lb[0].rank).toBe(1);
    expect(lb[0].totalXP).toBe(1000);
    expect(String(lb[1].user._id)).toBe(String(student1._id));
    expect(lb[1].rank).toBe(2);
  });
});
