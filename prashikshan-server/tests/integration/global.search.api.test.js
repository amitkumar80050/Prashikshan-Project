const request = require('supertest');
const app = require('../../src/app');
const Job = require('../../src/models/Job');
const Course = require('../../src/models/Course');
const Hackathon = require('../../src/models/Hackathon');
const ForumQuestion = require('../../src/models/ForumQuestion');
const AlumniProfile = require('../../src/models/AlumniProfile');
const College = require('../../src/models/College');
const Company = require('../../src/models/Company');
const HR = require('../../src/models/HR');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Global Search Module API (Module 35)', () => {
  it('covers cross-entity unified search, suggestions, recent queries, and strictly enforces that private records never appear in unauthorized results', async () => {
    // 1. Setup Colleges & Users
    const collegeA = await College.create({
      name: 'Delhi Institute of Technology',
      code: 'DIT-' + Date.now(),
      type: 'government',
    });

    const collegeB = await College.create({
      name: 'Mumbai Engineering College',
      code: 'MEC-' + Date.now(),
      type: 'private',
    });

    const { user: studentA } = await createUser({
      role: 'student',
      firstName: 'Aarav',
      lastName: 'Kapoor',
      college: collegeA._id,
    });

    const { user: studentB } = await createUser({
      role: 'student',
      firstName: 'Diya',
      lastName: 'Patel',
      college: collegeB._id,
    });

    const { user: alumniPrivateUser } = await createUser({
      role: 'alumni',
      firstName: 'Rohan',
      lastName: 'PrivateAlumni',
      college: collegeA._id,
    });

    const { user: alumniPublicUser } = await createUser({
      role: 'alumni',
      firstName: 'Neha',
      lastName: 'PublicAlumni',
      college: collegeA._id,
    });

    const { user: alumniCollegeOnlyUser } = await createUser({
      role: 'alumni',
      firstName: 'Karan',
      lastName: 'CollegeOnlyAlumni',
      college: collegeA._id,
    });

    // 2. Setup Alumni Profiles with distinct visibilities
    await AlumniProfile.create({
      user: alumniPublicUser._id,
      college: collegeA._id,
      graduationYear: 2022,
      currentCompany: 'QuantumCorp',
      currentDesignation: 'Staff Software Engineer',
      skills: ['QuantumCloud', 'React'],
      visibility: 'public',
    });

    await AlumniProfile.create({
      user: alumniCollegeOnlyUser._id,
      college: collegeA._id,
      graduationYear: 2021,
      currentCompany: 'QuantumCorp',
      currentDesignation: 'Frontend Lead',
      skills: ['QuantumCloud', 'Next.js'],
      visibility: 'college_only',
    });

    await AlumniProfile.create({
      user: alumniPrivateUser._id,
      college: collegeA._id,
      graduationYear: 2020,
      currentCompany: 'QuantumCorp',
      currentDesignation: 'Principal Architect',
      skills: ['QuantumCloud', 'Security'],
      visibility: 'private', // Strictly private!
    });

    // 3. Setup searchable entities (Job, Course, Hackathon, Forum Question)
    const company = await Company.create({
      name: 'Quantum Corp Labs',
      registrationNumber: 'REG-' + Date.now(),
      industry: 'Software',
      isVerified: true,
      createdBy: studentA._id,
    });

    const hr = await HR.create({
      user: studentA._id,
      company: company._id,
      role: 'admin_hr',
    });

    await Job.create({
      company: company._id,
      postedBy: hr._id,
      title: 'Full Stack QuantumCloud Engineer',
      description: 'Build enterprise platforms using QuantumCloud and React.',
      skillsRequired: ['QuantumCloud', 'React', 'Node'],
      status: 'open',
    });

    await Course.create({
      title: 'Mastering QuantumCloud Infrastructure',
      description: 'Deep dive into cloud native QuantumCloud architecture.',
      category: 'cloud',
      tags: ['QuantumCloud', 'DevOps'],
      status: 'published',
      isPublished: true,
      trainerId: studentA._id,
      createdBy: studentA._id,
    });

    await Hackathon.create({
      title: 'QuantumCloud AI Hackathon 2026',
      description: 'Build groundbreaking generative applications using QuantumCloud.',
      theme: 'Cloud AI',
      tags: ['QuantumCloud', 'AI'],
      status: 'registration_open',
      organizer: studentA._id,
      organizerModel: 'User',
      registrationDeadline: new Date(Date.now() + 86400000),
      startDate: new Date(Date.now() + 172800000),
      submissionDeadline: new Date(Date.now() + 259200000),
    });

    await ForumQuestion.create({
      author: studentA._id,
      title: 'Best practices for QuantumCloud deployment pipelines',
      body: 'How should we configure CI/CD pipelines when deploying to QuantumCloud services?',
      category: 'tech_talk',
      tags: ['QuantumCloud', 'CI/CD'],
      status: 'active',
    });

    // 4. Test Cross-Entity Unified Search
    const searchRes = await request(app)
      .get('/api/v1/search?q=QuantumCloud')
      .set('Authorization', authHeader(studentA));

    expect(searchRes.status).toBe(200);
    expect(searchRes.body.success).toBe(true);
    expect(searchRes.body.data.length).toBeGreaterThanOrEqual(4);

    const typesFound = searchRes.body.data.map((r) => r.type);
    expect(typesFound).toContain('job');
    expect(typesFound).toContain('course');
    expect(typesFound).toContain('hackathon');
    expect(typesFound).toContain('forum');

    // 5. Test Scoped Search (type=courses)
    const coursesRes = await request(app)
      .get('/api/v1/search?q=QuantumCloud&type=courses')
      .set('Authorization', authHeader(studentA));

    expect(coursesRes.status).toBe(200);
    expect(coursesRes.body.data.every((r) => r.type === 'course')).toBe(true);

    // 6. Test Auto-Complete Suggestions
    const suggestRes = await request(app)
      .get('/api/v1/search/suggestions?q=Quantum')
      .set('Authorization', authHeader(studentA));

    expect(suggestRes.status).toBe(200);
    expect(suggestRes.body.data.length).toBeGreaterThanOrEqual(1);
    expect(suggestRes.body.data[0].text).toContain('Quantum');

    // 7. Test Recent Searches
    const recentRes = await request(app)
      .get('/api/v1/search/recent')
      .set('Authorization', authHeader(studentA));

    expect(recentRes.status).toBe(200);
    expect(recentRes.body.data.some((r) => r.query === 'quantumcloud')).toBe(true);

    // Clear recent searches
    const clearRes = await request(app)
      .delete('/api/v1/search/recent')
      .set('Authorization', authHeader(studentA));
    expect(clearRes.status).toBe(200);

    const recentAfterClear = await request(app)
      .get('/api/v1/search/recent')
      .set('Authorization', authHeader(studentA));
    expect(recentAfterClear.body.data.length).toBe(0);

    // 8. CRITICAL ACCEPTANCE CRITERIA: "Private records never appear in unauthorized results"
    // Student B is from College B (unauthorized for College A's college_only & private profiles)
    const searchUnauthorized = await request(app)
      .get('/api/v1/search?q=QuantumCloud&type=alumni')
      .set('Authorization', authHeader(studentB));

    expect(searchUnauthorized.status).toBe(200);
    const returnedAlumni = searchUnauthorized.body.data;
    const returnedTitles = returnedAlumni.map((r) => r.title);

    // Public alumni MUST appear
    expect(returnedTitles).toContain('Neha PublicAlumni');

    // College-only alumni MUST NOT appear for student from College B
    expect(returnedTitles).not.toContain('Karan CollegeOnlyAlumni');

    // Private alumni MUST NEVER appear in search results
    expect(returnedTitles).not.toContain('Rohan PrivateAlumni');

    // Double check with empty query to verify full catalog sweep
    const allAlumniSearch = await request(app)
      .get('/api/v1/search?type=alumni')
      .set('Authorization', authHeader(studentB));

    expect(allAlumniSearch.status).toBe(200);
    const allTitles = allAlumniSearch.body.data.map((r) => r.title);
    expect(allTitles).not.toContain('Rohan PrivateAlumni');
    expect(allTitles).not.toContain('Karan CollegeOnlyAlumni');
  });
});
