const express = require('express');
const translationController = require('./translation.controller');
const { translationLimiter } = require('../../middlewares/rateLimiter');

const router = express.Router();

router.post('/translate', translationLimiter, translationController.translate);

module.exports = router;
