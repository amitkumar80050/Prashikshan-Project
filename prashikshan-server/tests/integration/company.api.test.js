const request = require('supertest');
const app = require('../../src/app');
const { createCompanyWithHR, createUser, createStudent, objectId } = require('../factories');
const Application = require('../../src/models/Application');
const { authHeader } = require('../helpers/auth');

jest.mock('../../src/utils/email', () => ({
  sendEmail: jest.fn().mockResolvedValue(undefined),
  resetPasswordEmailTemplate: jest.fn(() => '<p>Invitation</p>'),
}));

describe('Company API', () => {
  it('GET /companies/me returns 404 for a user with no company profile', async () => {
    const { user } = await createUser({ role: 'company_hr' });

    const res = await request(app)
      .get('/api/v1/companies/me')
      .set('Authorization', authHeader(user));

    expect(res.status).toBe(404);
  });

  it('GET /companies/me returns the profile for an existing company', async () => {
    const { user, company } = await createCompanyWithHR();

    const res = await request(app)
      .get('/api/v1/companies/me')
      .set('Authorization', authHeader(user));

    expect(res.status).toBe(200);
   expect(res.body.data.name).toBe(company.name);
  });

  it('prevents company users from reading another company profile', async () => {
    const { user } = await createUser({ role: 'company_hr' });
    const otherCompanyId = objectId();
    const otherProfile = await request(app)
      .get(`/api/v1/companies/${otherCompanyId}`)
      .set('Authorization', authHeader(user));

    expect(otherProfile.status).toBe(403);
  });

  it('limits the company directory to the signed-in company for company users', async () => {
    const { user, company } = await createCompanyWithHR();
    await createCompanyWithHR();

    const response = await request(app)
      .get('/api/v1/companies')
      .set('Authorization', authHeader(user));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(String(response.body.data[0]._id)).toBe(String(company._id));
  });

  it('lets authorized company HR invite mentors into the company workspace', async () => {
    const { user, company } = await createCompanyWithHR();
    const authorization = authHeader(user);
    const invited = await request(app)
      .post(`/api/v1/companies/${company._id}/mentors`)
      .set('Authorization', authorization)
      .send({ firstName: 'Asha', lastName: 'Mentor', email: 'asha.mentor@example.test' });
    const roster = await request(app)
      .get(`/api/v1/companies/${company._id}/mentors`)
      .set('Authorization', authorization);

    expect(invited.status).toBe(201);
    expect(invited.body.data.role).toBe('mentor');
    expect(String(invited.body.data.company)).toBe(String(company._id));
    expect(roster.status).toBe(200);
    expect(roster.body.data).toHaveLength(1);
    expect(roster.body.data[0].email).toBe('asha.mentor@example.test');
  });

  it('searches candidates using their profile skills and company-visible filters', async () => {
    const { user: recruiter } = await createCompanyWithHR();
    const { student } = await createStudent({}, {
      department: 'Computer Science',
      cgpa: 8.7,
      skills: [{ name: 'React', level: 'advanced' }],
    });

    const response = await request(app)
      .get('/api/v1/candidates?skills=React&minCgpa=8&department=Computer%20Science')
      .set('Authorization', authHeader(recruiter));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(String(response.body.data[0]._id)).toBe(String(student._id));
    expect(response.body.data[0].user.firstName).toBe('Test');
  });

  it('limits candidate application history to the recruiter company', async () => {
    const { user: recruiter } = await createCompanyWithHR();
    const { user: otherCompanyUser } = await createCompanyWithHR();
    const { student } = await createStudent({}, { skills: [{ name: 'JavaScript' }] });
    const jobResponse = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', authHeader(otherCompanyUser))
      .send({ title: 'Private company role', description: 'Role details' });

    await Application.create({ studentId: student._id, jobId: jobResponse.body.data._id });

    const response = await request(app)
      .get(`/api/v1/candidates/${student._id}/applications`)
      .set('Authorization', authHeader(recruiter));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(0);
  });

  it('rejects access without a token', async () => {
    const res = await request(app).get('/api/v1/companies/me');
    expect(res.status).toBe(401);
  });

  it('POST /companies/jobs creates a job for an authenticated HR', async () => {
    const { user } = await createCompanyWithHR();

    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', authHeader(user))
      .send({ title: 'QA Engineer', description: 'Testing role', location: 'Remote' });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('QA Engineer');
  });

  it('rejects job creation from a student role', async () => {
    const { user } = await createUser({ role: 'student' });

    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', authHeader(user))
      .send({ title: 'QA Engineer', description: 'Testing role' });

    expect(res.status).toBe(403);
  });

  it('allows a company recruiter to view pipeline analytics and run scoped matching', async () => {
    const { user } = await createCompanyWithHR();
    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', authHeader(user))
      .send({ title: 'Data Engineer', description: 'Build data services' });

    const analytics = await request(app)
      .get(`/api/v1/jobs/${created.body.data._id}/recruitment-analytics`)
      .set('Authorization', authHeader(user));
    const matches = await request(app)
      .post('/api/v1/ai/candidates/match')
      .set('Authorization', authHeader(user))
      .send({ jobId: created.body.data._id });

    expect(analytics.status).toBe(200);
    expect(analytics.body.data.totalApplications).toBe(0);
    expect(matches.status).toBe(200);
    expect(matches.body.data).toEqual([]);
  });

  it('prevents students from running matches or changing candidate stages', async () => {
    const { user: companyUser } = await createCompanyWithHR();
    const { user: student } = await createUser({ role: 'student' });
    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', authHeader(companyUser))
      .send({ title: 'Product Analyst', description: 'Analyze product data' });

    const matchResponse = await request(app)
      .post('/api/v1/ai/candidates/match')
      .set('Authorization', authHeader(student))
      .send({ jobId: created.body.data._id });
    const stageResponse = await request(app)
      .patch('/api/v1/jobs/applications/507f1f77bcf86cd799439011/status')
      .set('Authorization', authHeader(student))
      .send({ status: 'shortlisted', expectedStatus: 'applied' });

    expect(matchResponse.status).toBe(403);
    expect(stageResponse.status).toBe(403);
  });
});