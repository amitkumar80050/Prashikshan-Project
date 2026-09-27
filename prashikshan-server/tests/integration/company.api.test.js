const request = require('supertest');
const app = require('../../src/app');
const { createCompanyWithHR, createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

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
});