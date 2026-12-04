const express = require('express');
const aiController = require('./ai.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const { apiLimiter } = require('../../middlewares/rateLimiter');
const tenantScope = require('../../middlewares/tenantScope');
const { body } = require('express-validator');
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

router.post(
  '/candidates/match',
  tenantScope,
  authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'),
  (req, res, next) => {
    if (req.user?.role === 'super_admin') req.tenantFilter = { superAdmin: true };
    next();
  },
  body('jobId').isMongoId(),
  body('applicationIds').optional().isArray(),
  body('applicationIds.*').optional().isMongoId(),
  validate,
  aiController.matchCandidates
);

router.post(
  '/candidates/explain',
  tenantScope,
  authorize('company_hr', 'recruiter', 'placement_officer', 'super_admin'),
  (req, res, next) => {
    if (req.user?.role === 'super_admin') req.tenantFilter = { superAdmin: true };
    next();
  },
  body('jobId').isMongoId(),
  body('applicationId').isMongoId(),
  validate,
  aiController.explainCandidateMatch
);

router.post('/resume-analyzer', authorize('student'), resumeAnalyzerRules, validate, aiController.analyzeResume);
router.post('/resume/analyze', authorize('student'), resumeAnalyzerRules, validate, aiController.analyzeResume);
router.post('/resume/compare', authorize('student'), resumeAnalyzerRules, validate, aiController.analyzeResume);
router.get('/resume/history', authorize('student'), aiController.getResumeHistory);
router.delete('/resume/history/:id', authorize('student'), aiController.deleteResumeHistory);

router.post('/skill-gap', authorize('student'), skillGapRules, validate, aiController.skillGap);
router.post('/skill-gap/analyze', authorize('student'), skillGapRules, validate, aiController.skillGap);
router.get('/skill-gap/roadmap', authorize('student'), aiController.getSkillGapRoadmap);
router.get('/skill-gap/recommendations', authorize('student'), aiController.getSkillGapRoadmap);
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
router.post('/chat/feedback', aiController.chatFeedback);

router.post('/internships/match', authorize('student'), aiController.matchInternshipFit);
router.post('/tracking/summarize-week', authorize('student'), aiController.summarizeWeeklyLogs);

router.post('/colleges/:id/cohort-insights', authorize('college_admin', 'placement_officer', 'super_admin'), aiController.collegeCohortInsights);
router.post('/colleges/:id/report-summary', authorize('college_admin', 'placement_officer', 'super_admin'), aiController.collegeReportSummary);

router.post('/placement/drive-insights', authorize('placement_officer', 'college_admin', 'super_admin'), aiController.placementDriveInsights);
router.post('/jobs/structure-requirements', authorize('company_hr', 'recruiter', 'super_admin'), aiController.structureJobRequirements);
router.post('/mentors/match', authorize('student', 'alumni'), aiController.matchMentors);
router.post('/mentors/session-summary', authorize('mentor', 'student'), aiController.summarizeMentorSession);
router.post('/training/assist', authorize('trainer', 'college_admin', 'student', 'super_admin'), aiController.trainingAssist);
router.post('/admin/triage-summary', authorize('super_admin'), require('../admin/admin.controller').getAiTriageSummary);

module.exports = router;