const request = require('supertest');
const app = require('../../src/app');
const Hackathon = require('../../src/models/Hackathon');
const HackathonTeam = require('../../src/models/HackathonTeam');
const HackathonSubmission = require('../../src/models/HackathonSubmission');
const JudgeEvaluation = require('../../src/models/JudgeEvaluation');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Hackathon Module API (Module 31)', () => {
  it('covers the entire hackathon lifecycle: creation, problem tracks, teams, deadline lock, judging isolation, leaderboard, and certificates', async () => {
    const { user: organizer } = await createUser({
      role: 'trainer',
      firstName: 'Vikram',
      lastName: 'Organizer',
    });
    const { user: judge } = await createUser({
      role: 'mentor',
      firstName: 'Priya',
      lastName: 'Judge',
    });
    const { user: studentLead } = await createUser({
      role: 'student',
      firstName: 'Ananya',
      lastName: 'Lead',
    });
    const { user: studentMember } = await createUser({
      role: 'student',
      firstName: 'Rohan',
      lastName: 'Member',
    });

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const dayAfter = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const threeDaysLater = new Date(Date.now() + 72 * 60 * 60 * 1000);

    // 1. Organizer creates Hackathon
    const hackathonRes = await request(app)
      .post('/api/v1/hackathons')
      .set('Authorization', authHeader(organizer))
      .send({
        title: 'Prashikshan Global AI Hackathon 2026',
        tagline: 'Build next-generation agentic AI and cloud solutions',
        description: '36-hour hackathon to create innovative prototypes for societal impact.',
        theme: 'Artificial Intelligence',
        mode: 'online',
        registrationDeadline: tomorrow,
        startDate: dayAfter,
        submissionDeadline: threeDaysLater,
        minTeamSize: 1,
        maxTeamSize: 4,
        prizePool: {
          total: '₹2,00,000',
          breakdown: [
            { position: '1st Place', prize: '₹1,00,000', perks: 'Fast-track interview' },
            { position: '2nd Place', prize: '₹60,000', perks: 'Mentorship batch' },
            { position: '3rd Place', prize: '₹40,000', perks: 'Cloud credits' },
          ],
        },
        tags: ['AI', 'React', 'Node.js', 'LLMs'],
      });

    expect(hackathonRes.status).toBe(201);
    expect(hackathonRes.body.success).toBe(true);
    const hackathonId = hackathonRes.body.data._id;

    // 2. Organizer adds Problem Statements
    const problemRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/problems`)
      .set('Authorization', authHeader(organizer))
      .send({
        track: 'Agentic AI in Healthcare',
        title: 'AI Diagnostic Assistant for Rural Health Centers',
        description: 'Build an offline-first agentic triage assistant for rural clinics.',
        difficulty: 'advanced',
        expectedDeliverables: ['Working Prototype', 'Open Source GitHub Repo', 'Architecture Diagram'],
      });

    expect(problemRes.status).toBe(201);
    const problemId = problemRes.body.data._id;

    // 3. Student Lead creates a Team
    const teamRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/teams`)
      .set('Authorization', authHeader(studentLead))
      .send({
        name: 'Neural Pioneers',
        problemStatementId: problemId,
      });

    expect(teamRes.status).toBe(201);
    const team = teamRes.body.data;
    const teamId = team._id;
    const inviteCode = team.inviteCode;
    expect(inviteCode).toBeDefined();

    // 4. Student Member joins team using invite code
    const joinRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/teams/join`)
      .set('Authorization', authHeader(studentMember))
      .send({ inviteCode });

    expect(joinRes.status).toBe(200);
    expect(joinRes.body.data.members.length).toBe(2);

    // 5. Duplicate team registration prevention: Lead cannot join or create another team
    const dupRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/teams`)
      .set('Authorization', authHeader(studentLead))
      .send({ name: 'Duplicate Team' });

    expect(dupRes.status).toBe(400);
    expect(dupRes.body.message).toContain('already registered in a team');

    // 6. Team submits Project
    const subRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/submissions`)
      .set('Authorization', authHeader(studentLead))
      .send({
        projectTitle: 'HealthAgent: Offline Rural Diagnostic Copilot',
        tagline: 'Edge AI assisting clinic workers in real-time patient triage',
        description: 'Built with React, WebAssembly, and local vector embeddings.',
        repositoryUrl: 'https://github.com/neural-pioneers/health-agent',
        liveDemoUrl: 'https://health-agent.demo.app',
        techStack: ['React', 'Node.js', 'WASM', 'VectorDB'],
      });

    expect(subRes.status).toBe(201);
    const submissionId = subRes.body.data._id;
    expect(subRes.body.data.status).toBe('submitted');

    // 7. Verify Deadline Lock Enforcement: Set submissionDeadline to past and attempt update
    await Hackathon.updateOne(
      { _id: hackathonId },
      { $set: { submissionDeadline: new Date(Date.now() - 1000 * 60) } }
    );

    const lockedRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/submissions`)
      .set('Authorization', authHeader(studentLead))
      .send({
        projectTitle: 'Late Update Attempt',
        description: 'Should be rejected because deadline passed.',
        repositoryUrl: 'https://github.com/neural-pioneers/health-agent',
      });

    expect(lockedRes.status).toBe(400);
    expect(lockedRes.body.message).toContain('strictly locked');

    // 8. Organizer assigns Judge
    const judgeAssignRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/judges`)
      .set('Authorization', authHeader(organizer))
      .send({ judgeIds: [judge._id] });

    expect(judgeAssignRes.status).toBe(200);

    // 9. Unauthorized user cannot submit judge evaluation (Judge Isolation)
    const unauthEvalRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/submissions/${submissionId}/evaluate`)
      .set('Authorization', authHeader(studentMember))
      .send({ scores: [{ criterionName: 'Innovation', score: 10, weight: 100 }] });

    expect(unauthEvalRes.status).toBe(403);

    // 10. Official Judge submits evaluation
    const evalRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/submissions/${submissionId}/evaluate`)
      .set('Authorization', authHeader(judge))
      .send({
        scores: [
          { criterionName: 'Innovation & Novelty', score: 9.5, weight: 25 },
          { criterionName: 'Technical Depth & Architecture', score: 9.0, weight: 25 },
          { criterionName: 'UI / UX & Design', score: 9.0, weight: 25 },
          { criterionName: 'Feasibility & Real-world Impact', score: 9.5, weight: 25 },
        ],
        feedback: 'Outstanding architecture and practical offline resilience for healthcare.',
        strengths: 'Offline WASM vector execution was super impressive.',
      });

    expect(evalRes.status).toBe(201);
    expect(evalRes.body.data.totalScore).toBeGreaterThan(9);

    // Verify submission averageScore updated
    const subAfterEval = await HackathonSubmission.findById(submissionId);
    expect(subAfterEval.averageScore).toBeGreaterThan(9);
    expect(subAfterEval.evaluationsCount).toBe(1);

    // 11. Organizer publishes Results
    const pubRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/results/publish`)
      .set('Authorization', authHeader(organizer));

    expect(pubRes.status).toBe(200);

    // 12. Leaderboard now shows Neural Pioneers in 1st place!
    const leaderRes = await request(app)
      .get(`/api/v1/hackathons/${hackathonId}/leaderboard`)
      .set('Authorization', authHeader(studentMember));

    expect(leaderRes.status).toBe(200);
    expect(leaderRes.body.data.isPublished).toBe(true);
    expect(leaderRes.body.data.standings.length).toBe(1);
    expect(leaderRes.body.data.standings[0].teamName).toBe('Neural Pioneers');
    expect(leaderRes.body.data.standings[0].rank).toBe(1);

    // 13. Organizer issues verifiable Hackathon Certificates
    const certRes = await request(app)
      .post(`/api/v1/hackathons/${hackathonId}/certificates/issue`)
      .set('Authorization', authHeader(organizer));

    expect(certRes.status).toBe(200);
    expect(certRes.body.data.issuedCount).toBe(2); // 2 team members
  });
});
