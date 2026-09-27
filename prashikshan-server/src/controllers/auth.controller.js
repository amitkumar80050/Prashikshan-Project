import * as authService from '../services/auth.service.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

function deviceInfoFrom(req) {
  return { userAgent: req.headers['user-agent'], ip: req.ip };
}

export async function register(req, res, next) {
  try {
    const user = await authService.register(req.body);
    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email to verify your account.',
      data: user
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { accessToken, refreshToken, user } = await authService.login({
      ...req.body,
      deviceInfo: deviceInfoFrom(req)
    });
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
    res.status(200).json({ success: true, data: { accessToken, user } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body.refreshToken;
    await authService.logout({ refreshToken });
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body.refreshToken;
    const { accessToken, refreshToken: newRefreshToken } = await authService.refreshAccessToken({
      refreshToken
    });
    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, refreshCookieOptions());
    res.status(200).json({ success: true, data: { accessToken } });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { uid, token } = req.query;
    await authService.verifyEmail({ userId: uid, token });
    res.status(200).json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    next(err);
  }
}

export async function resendVerification(req, res, next) {
  try {
    await authService.resendVerification({ email: req.body.email });
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, a verification link has been sent.'
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    await authService.forgotPassword({ email: req.body.email });
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent.'
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { uid, token } = req.query;
    await authService.resetPassword({ userId: uid, token, newPassword: req.body.password });
    res.status(200).json({ success: true, message: 'Password reset successfully. Please log in again.' });
  } catch (err) {
    next(err);
  }
}

export async function requestOtp(req, res, next) {
  try {
    await authService.requestOtp({ email: req.body.email });
    res.status(200).json({ success: true, message: 'OTP sent to your registered email' });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const { accessToken, refreshToken, user } = await authService.verifyOtp({
      ...req.body,
      deviceInfo: deviceInfoFrom(req)
    });
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
    res.status(200).json({ success: true, data: { accessToken, user } });
  } catch (err) {
    next(err);
  }
}

// Called after passport's Google strategy has already authenticated req.user
export async function googleCallback(req, res, next) {
  try {
    const { accessToken, refreshToken, user } = await authService.issueSession(
      req.user,
      deviceInfoFrom(req)
    );
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
    // Redirect back to frontend with the access token as a one-time query param,
    // which the frontend immediately exchanges/stores and strips from the URL.
    res.redirect(`${process.env.FRONTEND_URL}/oauth/callback?accessToken=${accessToken}`);
  } catch (err) {
    next(err);
  }
}

export function me(req, res) {
  res.status(200).json({ success: true, data: req.user.toSafeObject ? req.user.toSafeObject() : req.user });
}