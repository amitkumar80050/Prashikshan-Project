const express = require('express');
const aiController = require('./ai.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const { apiLimiter } = require('../../middlewares/rateLimiter');
const {
  resumeAnalyzerRules,
  skillGapRules,
  careerGuidanceRules,
  startInterviewRules,
  answerInterviewRules,
  chatbotRules,
} = require('./ai.validation');

const router = express.Router();

router.use(authenticate);

// AI calls are more expensive than typical CRUD — reuse the shared
// apiLimiter rather than leaving these unlimited.
router.use(apiLimiter);

router.post('/resume-analyzer', authorize('student'), resumeAnalyzerRules, validate, aiController.analyzeResume);
router.post('/skill-gap', authorize('student'), skillGapRules, validate, aiController.skillGap);
router.post('/career-guidance', authorize('student'), careerGuidanceRules, validate, aiController.careerGuidance);

router.post('/interview/start', authorize('student'), startInterviewRules, validate, aiController.startInterview);
router.post(
  '/interview/:sessionId/answer',
  authorize('student'),
  answerInterviewRules,
  validate,
  aiController.answerInterview
);
router.get('/interview/:sessionId', authorize('student'), aiController.getInterview);

router.get('/recommendations/internships', authorize('student'), aiController.recommendInternships);
router.get('/recommendations/jobs', authorize('student'), aiController.recommendJobs);
router.get('/recommendations/mentors', authorize('student'), aiController.recommendMentors);
router.get('/recommendations/projects', authorize('student'), aiController.recommendProjects);

router.post('/chat', chatbotRules, validate, aiController.chat);
router.get('/chat/history', aiController.chatHistory);

module.exports = router;