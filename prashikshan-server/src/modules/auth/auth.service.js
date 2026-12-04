const crypto = require('crypto');
const User = require('../../models/User');
const Token = require('../../models/Token');
const ApiError = require('../../shared/ApiError');
const env = require('../../config/env');
const { TOKEN_TYPES } = require('../../utils/constants');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../../utils/jwt');
const { generateRawToken, hashToken, generateOtp } = require('../../utils/tokenUtils');
const {
  sendEmail,
  registrationOtpEmailTemplate,
  googleWelcomeCredentialsEmailTemplate,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
  otpEmailTemplate,
} = require('../../utils/email');
const { verifyGoogleIdToken } = require('../../utils/googleAuth');
const logger = require('../../config/logger');

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000;
const EMAIL_VERIFICATION_EXPIRY_HOURS = parseInt(process.env.EMAIL_VERIFICATION_EXPIRY_HOURS, 10) || 24;
const PASSWORD_RESET_EXPIRY_MINUTES = parseInt(process.env.PASSWORD_RESET_EXPIRY_MINUTES, 10) || 30;
const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES, 10) || 15;

function refreshTtlMs() {
  const days = parseInt(String(env.jwt.refreshExpiresIn).replace(/[^0-9]/g, ''), 10) || 7;
  return days * 24 * 60 * 60 * 1000;
}

async function storeRefreshToken(userId, rawRefreshToken, meta = {}) {
  await Token.create({
    user: userId,
    type: TOKEN_TYPES.REFRESH,
    tokenHash: hashToken(rawRefreshToken),
    meta,
    expiresAt: new Date(Date.now() + refreshTtlMs()),
  });
}

async function issueSession(user, deviceInfo = {}) {
  const payload = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await storeRefreshToken(user._id, refreshToken, deviceInfo);

  return { accessToken, refreshToken, user: user.toSafeObject() };
}

exports.register = async ({ name, email, password, role, college, company }) => {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const trimmedName = (name || '').trim();
  const [firstName, ...rest] = trimmedName.split(' ');
  const lastName = rest.join(' ') || firstName; // fallback if only one name given

  if (!firstName) {
    throw ApiError.badRequest('Full name is required');
  }

  const user = await User.create({
    email: normalizedEmail,
    password,
    firstName,
    lastName,
    role: role || 'student', // public signup form defaults to student
    college,
    company,
  });

  // Generate 6-digit OTP for email verification
  const otp = generateOtp(6);
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.EMAIL_VERIFICATION,
    tokenHash: hashToken(otp),
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  // Also create link token for link-based verification compatibility
  const rawToken = generateRawToken();
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.EMAIL_VERIFICATION,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_EXPIRY_HOURS * 60 * 60 * 1000),
  });

  // Send verification email with 6-digit OTP (non-blocking)
  logger.info(`[REGISTRATION OTP] Email: ${user.email} | OTP: ${otp}`);
  sendEmail({
    to: user.email,
    subject: `Your Prashikshan Verification Code: ${otp}`,
    html: registrationOtpEmailTemplate(user.firstName, otp),
  }).catch((err) => {
    logger.error(`Error sending registration OTP email: ${err.message}`);
  });

  return {
    id: user._id,
    email: user.email,
    role: user.role,
    otpSent: true,
    ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
  };
};

exports.login = async ({ email, password, deviceInfo }) => {
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (user.isLocked) {
    throw new ApiError(423, 'Account temporarily locked due to too many failed login attempts. Try again later.');
  }

  if (!user.password) {
    throw ApiError.badRequest('This account uses social login. Please sign in with Google.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const update = { $inc: { loginAttempts: 1 } };
    if (user.loginAttempts + 1 >= MAX_LOGIN_ATTEMPTS) {
      update.$set = { lockUntil: new Date(Date.now() + LOCK_TIME_MS) };
      logger.warn(`Account locked due to repeated failed logins: ${user.email}`);
    }
    // Atomic updates avoid a DocumentNotFoundError if an account is removed
    // between the password check and persistence (for example during reseeding).
    await User.updateOne({ _id: user._id }, update);
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('This account has been deactivated. Contact support.');
  }

  const loggedInUser = await User.findOneAndUpdate(
    { _id: user._id, isActive: true },
    { $set: { loginAttempts: 0, lastLogin: new Date() }, $unset: { lockUntil: 1 } },
    { new: true, runValidators: true }
  );
  if (!loggedInUser) throw ApiError.unauthorized('Account is no longer available. Please try again.');

  return issueSession(loggedInUser, deviceInfo);
};

exports.logout = async (refreshToken) => {
  if (!refreshToken) return;
  await Token.updateOne(
    { tokenHash: hashToken(refreshToken), type: TOKEN_TYPES.REFRESH },
    { isRevoked: true }
  );
};

exports.refreshToken = async (refreshToken) => {
  if (!refreshToken) {
    throw ApiError.badRequest('Refresh token required');
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const stored = await Token.findOne({
    tokenHash: hashToken(refreshToken),
    type: TOKEN_TYPES.REFRESH,
    isRevoked: false,
  });

  if (!stored || stored.expiresAt < new Date()) {
    throw ApiError.unauthorized('Refresh token is no longer valid');
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User not found or inactive');
  }

  // Consume the refresh token atomically. If two tabs refresh together, only
  // one request can rotate it; a stale second request receives 401, not a
  // Mongoose save race or an unexpected 500.
  const consumed = await Token.findOneAndUpdate(
    { _id: stored._id, isRevoked: false, expiresAt: { $gt: new Date() } },
    { $set: { isRevoked: true } },
    { new: false }
  );
  if (!consumed) throw ApiError.unauthorized('Refresh token is no longer valid');

  const newPayload = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(newPayload);
  const newRefreshToken = signRefreshToken(newPayload);
  await storeRefreshToken(user._id, newRefreshToken, consumed.meta);

  return { accessToken, refreshToken: newRefreshToken };
};

exports.verifyEmail = async ({ userId, token }) => {
  const record = await Token.findOne({
    user: userId,
    type: TOKEN_TYPES.EMAIL_VERIFICATION,
    tokenHash: hashToken(token),
    isRevoked: false,
  });

  if (!record || record.expiresAt < new Date()) {
    throw ApiError.badRequest('Verification link is invalid or has expired');
  }

  await User.findByIdAndUpdate(userId, { isEmailVerified: true });
  record.isRevoked = true;
  await record.save();
};

exports.resendVerification = async (email) => {
  const user = await User.findOne({ email });
  if (!user || user.isEmailVerified) return;

  await Token.updateMany(
    { user: user._id, type: TOKEN_TYPES.EMAIL_VERIFICATION, isRevoked: false },
    { isRevoked: true }
  );

  const rawToken = generateRawToken();
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.EMAIL_VERIFICATION,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_EXPIRY_HOURS * 60 * 60 * 1000),
  });

  const link = `${env.clientUrl}/verify-email?token=${rawToken}&uid=${user._id}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your Prashikshan account',
    html: verificationEmailTemplate(user.firstName, link),
  });
};

exports.forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) return;

  await Token.updateMany(
    { user: user._id, type: TOKEN_TYPES.PASSWORD_RESET, isRevoked: false },
    { isRevoked: true }
  );

  const rawToken = generateRawToken();
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.PASSWORD_RESET,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000),
  });

  const link = `${env.clientUrl}/reset-password?token=${rawToken}&uid=${user._id}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your Prashikshan password',
    html: resetPasswordEmailTemplate(user.firstName, link),
  });
};

exports.resetPassword = async ({ userId, token, newPassword }) => {
  const record = await Token.findOne({
    user: userId,
    type: TOKEN_TYPES.PASSWORD_RESET,
    tokenHash: hashToken(token),
    isRevoked: false,
  });

  if (!record || record.expiresAt < new Date()) {
    throw ApiError.badRequest('Reset link is invalid or has expired');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  user.password = newPassword;
  user.loginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  record.isRevoked = true;
  await record.save();

  await Token.updateMany(
    { user: userId, type: TOKEN_TYPES.REFRESH, isRevoked: false },
    { isRevoked: true }
  );
};

exports.requestOtp = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw ApiError.notFound('No account found with this email');
  }

  await Token.updateMany(
    { user: user._id, type: TOKEN_TYPES.OTP_LOGIN, isRevoked: false },
    { isRevoked: true }
  );

  const otp = generateOtp(6);
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.OTP_LOGIN,
    tokenHash: hashToken(otp),
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  await sendEmail({
    to: user.email,
    subject: 'Your Prashikshan login OTP',
    html: otpEmailTemplate(user.firstName, otp),
  });
};

exports.verifyOtp = async ({ email, otp, code, deviceInfo }) => {
  const codeValue = (otp || code || '').toString().trim();
  if (!codeValue) {
    throw ApiError.badRequest('OTP code is required');
  }

  const normalizedEmail = (email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw ApiError.unauthorized('Invalid OTP or account not found');
  }

  const record = await Token.findOne({
    user: user._id,
    type: { $in: [TOKEN_TYPES.OTP_LOGIN, TOKEN_TYPES.EMAIL_VERIFICATION] },
    tokenHash: hashToken(codeValue),
    isRevoked: false,
  });

  if (!record || record.expiresAt < new Date()) {
    throw ApiError.unauthorized('Invalid or expired OTP');
  }

  record.isRevoked = true;
  await record.save();

  if (!user.isEmailVerified) {
    user.isEmailVerified = true;
  }
  user.lastLogin = new Date();
  await user.save();

  return issueSession(user, deviceInfo);
};

exports.verifyRegistrationOtp = async ({ email, otp, code, deviceInfo }) => {
  const codeValue = (otp || code || '').toString().trim();
  if (!codeValue) {
    throw ApiError.badRequest('Verification code is required');
  }

  const normalizedEmail = (email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw ApiError.badRequest('No account found with this email');
  }

  const record = await Token.findOne({
    user: user._id,
    type: { $in: [TOKEN_TYPES.EMAIL_VERIFICATION, TOKEN_TYPES.OTP_LOGIN] },
    tokenHash: hashToken(codeValue),
    isRevoked: false,
  });

  if (!record || record.expiresAt < new Date()) {
    throw ApiError.badRequest('Verification code is invalid or has expired. Please request a new code.');
  }

  record.isRevoked = true;
  await record.save();

  user.isEmailVerified = true;
  user.lastLogin = new Date();
  await user.save();

  return issueSession(user, deviceInfo);
};

exports.resendRegistrationOtp = async (email) => {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail) {
    throw ApiError.badRequest('Email is required');
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    return { email: normalizedEmail };
  }

  if (user.isEmailVerified) {
    return { email: normalizedEmail, alreadyVerified: true };
  }

  await Token.updateMany(
    { user: user._id, type: TOKEN_TYPES.EMAIL_VERIFICATION, isRevoked: false },
    { isRevoked: true }
  );

  const otp = generateOtp(6);
  await Token.create({
    user: user._id,
    type: TOKEN_TYPES.EMAIL_VERIFICATION,
    tokenHash: hashToken(otp),
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  logger.info(`[RESEND OTP] Email: ${user.email} | OTP: ${otp}`);
  sendEmail({
    to: user.email,
    subject: `Your New Prashikshan Verification Code: ${otp}`,
    html: registrationOtpEmailTemplate(user.firstName, otp),
  }).catch((err) => {
    logger.error(`Error sending resend OTP email: ${err.message}`);
  });

  return {
    email: user.email,
    otpSent: true,
    ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
  };
};

exports.googleLogin = async ({ idToken, deviceInfo }) => {
  const profile = await verifyGoogleIdToken(idToken);

  let user = await User.findOne({
    $or: [
      { 'authProviders.provider': 'google', 'authProviders.providerId': profile.googleId },
      { email: profile.email },
    ],
  }).select('+password');

  if (!user) {
    // Generate secure temporary password and OTP
    const randomHex = crypto.randomBytes(4).toString('hex');
    const tempPassword = `Prk@${randomHex}!`;
    const otp = generateOtp(6);

    user = await User.create({
      email: profile.email,
      password: tempPassword,
      firstName: profile.firstName || 'User',
      lastName: profile.lastName || '',
      role: 'student',
      isEmailVerified: true,
      authProviders: [{ provider: 'google', providerId: profile.googleId }],
      profile: { avatar: profile.avatar },
    });

    // Record OTP token for verification history
    await Token.create({
      user: user._id,
      type: TOKEN_TYPES.EMAIL_VERIFICATION,
      tokenHash: hashToken(otp),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    // Send credentials and OTP to user's Google email (non-blocking)
    logger.info(`[GOOGLE NEW USER] Email: ${user.email} | Temp Password: ${tempPassword} | OTP: ${otp}`);
    sendEmail({
      to: user.email,
      subject: 'Welcome to Prashikshan! Your Account Credentials & Verification Details',
      html: googleWelcomeCredentialsEmailTemplate(user.firstName, user.email, tempPassword, otp),
    }).catch((err) => {
      logger.error(`Error sending Google welcome email: ${err.message}`);
    });
  } else {
    let passwordUpdated = false;
    let tempPassword = null;
    let otp = null;

    if (!user.authProviders.some((p) => p.provider === 'google')) {
      user.authProviders.push({ provider: 'google', providerId: profile.googleId });
    }

    if (!user.password) {
      tempPassword = `Prk@${crypto.randomBytes(4).toString('hex')}!`;
      user.password = tempPassword;
      passwordUpdated = true;
      otp = generateOtp(6);
    }

    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
    }

    user.lastLogin = new Date();
    await user.save();

    if (passwordUpdated && tempPassword) {
      sendEmail({
        to: user.email,
        subject: 'Prashikshan Account Credentials for Direct Password Login',
        html: googleWelcomeCredentialsEmailTemplate(user.firstName, user.email, tempPassword, otp),
      }).catch((err) => {
        logger.error(`Error sending Google credentials email: ${err.message}`);
      });
    }
  }

  return issueSession(user, deviceInfo);
};

exports.issueSession = issueSession;

