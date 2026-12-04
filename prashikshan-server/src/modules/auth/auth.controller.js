const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const ApiError = require('../../shared/ApiError');
const authService = require('./auth.service');

const REFRESH_COOKIE_NAME = 'refreshToken';

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function deviceInfoFrom(req) {
  return { userAgent: req.headers['user-agent'], ip: req.ip };
}

exports.register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Registration successful. Please check your email to verify your account.',
    data: result,
  });
});

exports.login = catchAsync(async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.login({
    ...req.body,
    deviceInfo: deviceInfoFrom(req),
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  sendSuccess(res, { message: 'Logged in successfully', data: { accessToken, user } });
});

exports.logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  if (refreshToken) {
    await authService.logout(refreshToken);
  }
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  sendSuccess(res, { message: 'Logged out successfully' });
});

exports.refreshToken = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  if (!refreshToken) {
    throw ApiError.unauthorized('No refresh token provided');
  }
  const { accessToken, refreshToken: newRefreshToken } = await authService.refreshToken(refreshToken);
  res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, refreshCookieOptions());
  sendSuccess(res, { message: 'Token refreshed', data: { accessToken, refreshToken: newRefreshToken } });
});

exports.verifyEmail = catchAsync(async (req, res) => {
  const { uid, token } = req.query;
  await authService.verifyEmail({ userId: uid, token });
  sendSuccess(res, { message: 'Email verified successfully' });
});

exports.resendVerification = catchAsync(async (req, res) => {
  await authService.resendVerification(req.body.email);
  sendSuccess(res, { message: 'If an account exists with this email, a verification link has been sent.' });
});

exports.forgotPassword = catchAsync(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  sendSuccess(res, { message: 'If an account exists with this email, a password reset link has been sent.' });
});

exports.resetPassword = catchAsync(async (req, res) => {
  const { uid, token } = req.query;
  await authService.resetPassword({ userId: uid, token, newPassword: req.body.password });
  sendSuccess(res, { message: 'Password reset successfully. Please log in again.' });
});

exports.requestOtp = catchAsync(async (req, res) => {
  await authService.requestOtp(req.body.email);
  sendSuccess(res, { message: 'OTP sent to your registered email' });
});

exports.verifyOtp = catchAsync(async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.verifyOtp({
    ...req.body,
    deviceInfo: deviceInfoFrom(req),
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  sendSuccess(res, { message: 'Logged in successfully', data: { accessToken, user } });
});

exports.verifyRegistrationOtp = catchAsync(async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.verifyRegistrationOtp({
    ...req.body,
    deviceInfo: deviceInfoFrom(req),
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  sendSuccess(res, {
    message: 'Email verified and logged in successfully',
    data: { accessToken, user },
  });
});

exports.resendRegistrationOtp = catchAsync(async (req, res) => {
  const result = await authService.resendRegistrationOtp(req.body.email);
  sendSuccess(res, {
    message: 'Verification code resent to your email address.',
    data: result,
  });
});

exports.googleLogin = catchAsync(async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.googleLogin({
    idToken: req.body.idToken,
    deviceInfo: deviceInfoFrom(req),
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  sendSuccess(res, { message: 'Logged in successfully', data: { accessToken, user } });
});

exports.me = catchAsync(async (req, res) => {
  sendSuccess(res, { data: req.user.toSafeObject() });
});

