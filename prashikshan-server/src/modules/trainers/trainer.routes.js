const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const controller = require('./trainer.controller');
const validate = require('../../validate');
const { body } = require('express-validator');

const profileRules = [
  body('bio').optional().isString().isLength({ max: 2000 }),
  body('expertise').optional().isArray({ max: 30 }),
  body('expertise.*').optional().isString().trim().isLength({ max: 80 }),
  body('experienceYears').optional().isInt({ min: 0, max: 60 }),
  body('linkedin').optional({ checkFalsy: true }).isURL({ protocols: ['https'], require_protocol: true }),
  body('institute.name').optional().isString().trim().isLength({ max: 160 }),
  body('institute.email').optional({ checkFalsy: true }).isEmail(),
  body('institute.phone').optional().isString().trim().isLength({ max: 40 }),
  body('institute.website').optional({ checkFalsy: true }).isURL({ protocols: ['https'], require_protocol: true }),
  body('institute.address').optional().isString().trim().isLength({ max: 300 }),
  body('institute.description').optional().isString().isLength({ max: 2000 }),
];

router.post('/', auth, authorize('trainer'), controller.createTrainer);
router.get('/me', auth, authorize('trainer'), controller.getMyTrainerProfile);
router.put('/me', auth, authorize('trainer'), profileRules, validate, controller.updateTrainerProfile);
router.get('/', controller.getAllTrainers);

module.exports = router;