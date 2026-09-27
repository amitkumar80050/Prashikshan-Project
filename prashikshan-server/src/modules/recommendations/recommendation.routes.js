const express = require('express');
const recommendationController = require('./recommendation.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');

const router = express.Router();

router.use(authenticate);

router.get('/internships', authorize('student'), recommendationController.forStudent);
router.get('/internships/:id/similar', recommendationController.similarInternships);

module.exports = router;