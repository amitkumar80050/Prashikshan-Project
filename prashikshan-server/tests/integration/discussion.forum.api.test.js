const request = require('supertest');
const app = require('../../src/app');
const ForumQuestion = require('../../src/models/ForumQuestion');
const ForumAnswer = require('../../src/models/ForumAnswer');
const ForumComment = require('../../src/models/ForumComment');
const ForumVote = require('../../src/models/ForumVote');
const ForumReport = require('../../src/models/ForumReport');
const ForumAuditLog = require('../../src/models/ForumAuditLog');
const Notification = require('../../src/models/Notification');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Discussion Forum Module API (Module 33)', () => {
  it('covers complete workflow: asking questions, idempotent voting, answering, comments, accepted solution, reports, and audited moderation', async () => {
    // 1. Create Users
    const { user: studentAuthor } = await createUser({
      role: 'student',
      firstName: 'Vikram',
      lastName: 'Seth',
    });

    const { user: studentResponder } = await createUser({
      role: 'student',
      firstName: 'Ananya',
      lastName: 'Roy',
    });

    const { user: studentVoter } = await createUser({
      role: 'student',
      firstName: 'Kabir',
      lastName: 'Das',
    });

    const { user: adminMod } = await createUser({
      role: 'super_admin',
      firstName: 'Admin',
      lastName: 'Moderator',
    });

    // 2. Create Question with validation check
    // Invalid (body too short)
    const invalidRes = await request(app)
      .post('/api/v1/forums/questions')
      .set('Authorization', authHeader(studentAuthor))
      .send({
        title: 'How to implement JWT?',
        body: 'Too short',
        category: 'tech_talk',
        tags: ['jwt', 'auth'],
      });
    expect(invalidRes.status).toBe(400);

    // Valid Question
    const createRes = await request(app)
      .post('/api/v1/forums/questions')
      .set('Authorization', authHeader(studentAuthor))
      .send({
        title: 'Best practices for storing JWT tokens securely in React applications',
        body: 'Should we store JWT tokens in localStorage, sessionStorage, or in httpOnly cookies with CSRF defense?',
        category: 'tech_talk',
        tags: ['react', 'jwt', 'security'],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    const questionId = createRes.body.data._id;
    expect(questionId).toBeDefined();

    // 3. List Questions with filters
    const listRes = await request(app)
      .get('/api/v1/forums/questions?category=tech_talk&tag=jwt')
      .set('Authorization', authHeader(studentVoter));

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);
    expect(listRes.body.data[0].title).toContain('JWT tokens');

    // 4. Post an Answer
    const answerRes = await request(app)
      .post(`/api/v1/forums/questions/${questionId}/answers`)
      .set('Authorization', authHeader(studentResponder))
      .send({
        content: 'The most secure pattern is using httpOnly, Secure, SameSite cookies with short expiration and refresh token rotation.',
      });

    expect(answerRes.status).toBe(201);
    expect(answerRes.body.success).toBe(true);
    const answerId = answerRes.body.data._id;

    // Verify notification was sent to question author
    const notif = await Notification.findOne({
      recipient: studentAuthor._id,
      type: 'forum_reply',
    });
    expect(notif).toBeDefined();

    // 5. Verify Idempotent Voting on Question
    // First Upvote (+1)
    const vote1 = await request(app)
      .post(`/api/v1/forums/questions/${questionId}/vote`)
      .set('Authorization', authHeader(studentVoter))
      .send({ value: 1 });

    expect(vote1.status).toBe(200);
    expect(vote1.body.data.votesCount).toBe(1);
    expect(vote1.body.data.userVote).toBe(1);
    expect(vote1.body.data.idempotent).toBe(false);

    // Repeated Upvote (+1) -> MUST BE IDEMPOTENT (votesCount stays 1, idempotent: true)
    const vote1Repeat = await request(app)
      .post(`/api/v1/forums/questions/${questionId}/vote`)
      .set('Authorization', authHeader(studentVoter))
      .send({ value: 1 });

    expect(vote1Repeat.status).toBe(200);
    expect(vote1Repeat.body.data.votesCount).toBe(1);
    expect(vote1Repeat.body.data.idempotent).toBe(true);

    // Switch to Downvote (-1) -> delta of -2 -> votesCount becomes -1
    const voteDown = await request(app)
      .post(`/api/v1/forums/questions/${questionId}/vote`)
      .set('Authorization', authHeader(studentVoter))
      .send({ value: -1 });

    expect(voteDown.status).toBe(200);
    expect(voteDown.body.data.votesCount).toBe(-1);
    expect(voteDown.body.data.userVote).toBe(-1);

    // Unvote (0) -> reset to 0
    const unvote = await request(app)
      .post(`/api/v1/forums/questions/${questionId}/vote`)
      .set('Authorization', authHeader(studentVoter))
      .send({ value: 0 });

    expect(unvote.status).toBe(200);
    expect(unvote.body.data.votesCount).toBe(0);
    expect(unvote.body.data.userVote).toBe(0);

    // 6. Upvote Answer idempotently
    const answerVote = await request(app)
      .post(`/api/v1/forums/answers/${answerId}/vote`)
      .set('Authorization', authHeader(studentVoter))
      .send({ value: 1 });

    expect(answerVote.status).toBe(200);
    expect(answerVote.body.data.votesCount).toBe(1);

    // 7. Add Comments to Question and Answer
    const qComment = await request(app)
      .post('/api/v1/forums/comments')
      .set('Authorization', authHeader(studentVoter))
      .send({
        targetType: 'question',
        targetId: questionId,
        content: 'Great question! Looking forward to seeing the consensus.',
      });
    expect(qComment.status).toBe(201);

    const aComment = await request(app)
      .post('/api/v1/forums/comments')
      .set('Authorization', authHeader(studentAuthor))
      .send({
        targetType: 'answer',
        targetId: answerId,
        content: 'Thanks, this aligns with OWASP recommendations.',
      });
    expect(aComment.status).toBe(201);

    // 8. Accept Answer by Question Author
    const acceptRes = await request(app)
      .patch(`/api/v1/forums/answers/${answerId}/accept`)
      .set('Authorization', authHeader(studentAuthor));

    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.accepted).toBe(true);

    // Verify question is updated with acceptedAnswer
    const updatedQ = await ForumQuestion.findById(questionId);
    expect(String(updatedQ.acceptedAnswer)).toBe(String(answerId));

    // Verify accepted notification
    const acceptedNotif = await Notification.findOne({
      recipient: studentResponder._id,
      type: 'forum_accepted',
    });
    expect(acceptedNotif).toBeDefined();

    // 9. Report Content
    const reportRes = await request(app)
      .post('/api/v1/forums/reports')
      .set('Authorization', authHeader(studentVoter))
      .send({
        targetType: 'question',
        targetId: questionId,
        reason: 'other',
        description: 'Test report checking moderation flow',
      });

    expect(reportRes.status).toBe(201);
    const reportId = reportRes.body.data._id;

    // 10. Moderation Actions & Audit Logging (Acceptance Criteria)
    // List reports as Moderator
    const reportsList = await request(app)
      .get('/api/v1/forums/moderation/reports?status=pending')
      .set('Authorization', authHeader(adminMod));

    expect(reportsList.status).toBe(200);
    expect(reportsList.body.data.some((r) => String(r._id) === String(reportId))).toBe(true);

    // Resolve Report (must be audited)
    const resolveRes = await request(app)
      .patch(`/api/v1/forums/moderation/reports/${reportId}`)
      .set('Authorization', authHeader(adminMod))
      .send({
        status: 'dismissed',
        resolutionNote: 'No violation found. Question is legitimate.',
      });

    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.status).toBe('dismissed');

    // Pin Question (must be audited)
    const pinRes = await request(app)
      .patch(`/api/v1/forums/questions/${questionId}/pin`)
      .set('Authorization', authHeader(adminMod))
      .send({ reason: 'Pinned as official security guideline' });

    expect(pinRes.status).toBe(200);
    expect(pinRes.body.data.isPinned).toBe(true);

    // Close Question (must be audited)
    const closeRes = await request(app)
      .patch(`/api/v1/forums/questions/${questionId}/close`)
      .set('Authorization', authHeader(adminMod))
      .send({ reason: 'Solved completely, closing to prevent spam' });

    expect(closeRes.status).toBe(200);
    expect(closeRes.body.data.isClosed).toBe(true);

    // Attempting to post answer on closed question should be rejected
    const blockedAnswerRes = await request(app)
      .post(`/api/v1/forums/questions/${questionId}/answers`)
      .set('Authorization', authHeader(studentVoter))
      .send({ content: 'Attempting to answer closed thread...' });

    expect(blockedAnswerRes.status).toBe(400);

    // Verify Moderation Audit Logs (Acceptance Criteria)
    const auditLogsRes = await request(app)
      .get('/api/v1/forums/moderation/audit-logs')
      .set('Authorization', authHeader(adminMod));

    expect(auditLogsRes.status).toBe(200);
    const actions = auditLogsRes.body.data.map((l) => l.action);
    expect(actions).toContain('dismiss_report');
    expect(actions).toContain('pin_question');
    expect(actions).toContain('close_question');

    // 11. Tags and Stats
    const tagsRes = await request(app)
      .get('/api/v1/forums/tags')
      .set('Authorization', authHeader(studentVoter));
    expect(tagsRes.status).toBe(200);

    const statsRes = await request(app)
      .get('/api/v1/forums/stats')
      .set('Authorization', authHeader(studentVoter));
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totalQuestions).toBeGreaterThanOrEqual(1);
    expect(statsRes.body.data.totalAnswers).toBeGreaterThanOrEqual(1);
  });
});
