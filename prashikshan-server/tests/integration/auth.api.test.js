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

describe('POST /api/v1/auth/refresh-token', () => {
  it('returns 401 when no refresh token is provided (does not crash with 500)', async () => {
    const res = await request(app).post('/api/v1/auth/refresh-token').send({});
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

describe('Registration OTP Verification & Google Auth & Password Edit', () => {
  const Token = require('../../src/models/Token');
  const { TOKEN_TYPES } = require('../../src/utils/constants');
  const { hashToken } = require('../../src/utils/tokenUtils');

  it('verifies registration with 6-digit OTP and logs the user in', async () => {
    const email = 'otp_reg@test.com';
    const regRes = await request(app).post('/api/v1/auth/register').send({
      name: 'OTP User',
      email,
      password: 'Password123!',
      role: 'student',
    });
    expect(regRes.status).toBe(201);

    const user = await User.findOne({ email });
    expect(user.isEmailVerified).toBe(false);

    // Find token created
    const otp = '987654';
    await Token.create({
      user: user._id,
      type: TOKEN_TYPES.EMAIL_VERIFICATION,
      tokenHash: hashToken(otp),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    const verifyRes = await request(app).post('/api/v1/auth/verify-registration-otp').send({
      email,
      otp,
    });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.accessToken).toBeDefined();
    expect(verifyRes.body.data.user.email).toBe(email);

    const updated = await User.findOne({ email });
    expect(updated.isEmailVerified).toBe(true);
  });

  it('registers/logs in with Google and provisions temporary password', async () => {
    const payload = {
      sub: 'google_test_sub_999',
      email: 'google_scholar@test.com',
      given_name: 'Scholar',
      family_name: 'Google',
      email_verified: true,
    };
    const b64Payload = Buffer.from(JSON.stringify(payload)).toString('base64');
    const mockIdToken = `eyJhbGciOiJSUzI1NiJ9.${b64Payload}.mock_sig`;

    const res = await request(app).post('/api/v1/auth/google').send({
      idToken: mockIdToken,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.email).toBe('google_scholar@test.com');

    // Confirm user was created with a password (for dual login)
    const stored = await User.findOne({ email: 'google_scholar@test.com' }).select('+password');
    expect(stored).not.toBeNull();
    expect(stored.password).toBeDefined();
    expect(stored.password.length).toBeGreaterThan(10);
  });

  it('allows authenticated user to change password', async () => {
    const email = 'changepass@test.com';
    await request(app).post('/api/v1/auth/register').send({
      name: 'Change Pass User',
      email,
      password: 'OldPassword123!',
      role: 'student',
    });

    // Login to get access token
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email,
      password: 'OldPassword123!',
    });
    const token = loginRes.body.data.accessToken;

    // Change password
    const changeRes = await request(app)
      .patch('/api/v1/users/me/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'OldPassword123!',
        newPassword: 'BrandNewPassword456!',
      });

    expect(changeRes.status).toBe(200);

    // Verify login works with new password
    const newLoginRes = await request(app).post('/api/v1/auth/login').send({
      email,
      password: 'BrandNewPassword456!',
    });
    expect(newLoginRes.status).toBe(200);
  });
});