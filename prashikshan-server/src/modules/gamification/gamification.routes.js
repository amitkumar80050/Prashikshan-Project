const express = require('express');
const gamificationController = require('./gamification.controller');
const { authenticate, authorize } = require('../../middlewares/auth');

const router = express.Router();

router.use(authenticate);

router.get('/profile', gamificationController.getProfile);
router.get('/me', gamificationController.getProfile);
router.post('/daily-checkin', gamificationController.claimDailyCheckin);

router.get('/badges', gamificationController.listBadges);
router.post('/badges', authorize('super_admin', 'college_admin'), gamificationController.createBadge);

router.get('/challenges', gamificationController.listChallenges);
router.post('/challenges/:id/claim', gamificationController.claimChallenge);

router.get('/leaderboard', gamificationController.getLeaderboard);

router.post('/events', gamificationController.recordActivityEvent);

module.exports = router;
