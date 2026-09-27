const express = require('express');
const studentController = require('./student.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { singleDocumentUpload } = require('../../middlewares/upload');
const {
  validateProfileUpdate,
  validateEducation,
  validateSkill,
  validateAchievement,
  validateProject,
} = require('./student.validation');

const router = express.Router();

router.use(authenticate);

// --- Self-service (student's own profile) ---
router.get('/me', studentController.getMyProfile);
router.patch('/me', validateProfileUpdate, studentController.updateMyProfile);
router.get('/me/dashboard', studentController.getDashboard);

router.post('/me/education', validateEducation, studentController.addEducation);
router.patch('/me/education/:eduId', studentController.updateEducation);
router.delete('/me/education/:eduId', studentController.removeEducation);

router.post('/me/skills', validateSkill, studentController.addSkill);
router.delete('/me/skills/:skillId', studentController.removeSkill);

router.post('/me/achievements', validateAchievement, studentController.addAchievement);
router.delete('/me/achievements/:achievementId', studentController.removeAchievement);

router.post('/me/resume', singleDocumentUpload('resume'), studentController.uploadResume);

router.patch('/me/portfolio', studentController.updatePortfolioLinks);
router.post('/me/portfolio/projects', validateProject, studentController.addProject);
router.delete('/me/portfolio/projects/:projectId', studentController.removeProject);
router.post('/me/portfolio/github-sync', studentController.syncGithub);

// --- Admin / placement / mentor views ---
router.get('/', authorize('super_admin', 'college_admin', 'placement_officer', 'mentor'), studentController.list);
router.get('/:id', authorize('super_admin', 'college_admin', 'placement_officer', 'mentor'), studentController.getById);

module.exports = router;