const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');

describe('POST /api/v1/auth/register', () => {
  it('registers a new user successfully', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@test.com',
      password: 'Password123!',
      role: 'student',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const stored = await User.findOne({ email: 'jane@test.com' });
    expect(stored).not.toBeNull();
    expect(stored.password).not.toBe('Password123!'); // must be hashed
  });

  it('rejects duplicate email registration', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Jane Doe',
      email: 'dupe@test.com',
      password: 'Password123!',
      role: 'student',
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Jane Two',
      email: 'dupe@test.com',
      password: 'Password123!',
      role: 'student',
    });

    expect(res.status).toBe(409); // ⚠️ confirm your ApiError conflict status matches
  });
});

describe('POST /api/v1/auth/login', () => {
  it('returns an access token and user for valid credentials', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Login User',
      email: 'login@test.com',
      password: 'Password123!',
      role: 'student',
    });

    // ⚠️ if email verification is enforced before login, this test needs
    // to manually verify the user first, e.g. via User.findOneAndUpdate
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'login@test.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.email).toBe('login@test.com');
  });

  it('rejects invalid password', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Login User 2',
      email: 'login2@test.com',
      password: 'Password123!',
      role: 'student',
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'login2@test.com',
      password: 'WrongPassword',
    });

    expect(res.status).toBe(401);
  });
});