const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const controller = require('./trainer.controller');

router.post('/', auth, authorize('trainer'), controller.createTrainer);
router.get('/me', auth, authorize('trainer'), controller.getMyTrainerProfile);
router.put('/me', auth, authorize('trainer'), controller.updateTrainerProfile);
router.get('/', controller.getAllTrainers);

module.exports = router;