const express = require('express');
const resumeController = require('./resume.controller');

const router = express.Router();

router.get('/resumes/:shareToken', resumeController.getPublicByToken);

module.exports = router;
