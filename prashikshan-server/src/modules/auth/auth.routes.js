const express = require('express');
const authController = require('./auth.controller');
const { authLimiter } = require('../../middlewares/rateLimiter');
const authenticate = require('../../middlewares/auth');
const { verifyCsrfToken } = require('../../middlewares/csrf');

const router = express.Router();

router.post('/register', authLimiter, authController.register);
router.post('/verify-registration-otp', authLimiter, authController.verifyRegistrationOtp);
router.post('/resend-registration-otp', authLimiter, authController.resendRegistrationOtp);
router.post('/login', authLimiter, authController.login);
router.post('/logout', authenticate, verifyCsrfToken, authController.logout);
router.post('/refresh-token', verifyCsrfToken, authController.refreshToken);
router.get('/me', authenticate, authController.me);


router.get('/verify-email', authController.verifyEmail);
router.post('/resend-verification', authLimiter, authController.resendVerification);

router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

router.post('/otp/request', authLimiter, authController.requestOtp);
router.post('/otp/verify', authLimiter, authController.verifyOtp);

router.post('/google', authLimiter, authController.googleLogin);

module.exports = router;