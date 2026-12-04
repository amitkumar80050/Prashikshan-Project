const express = require('express');
const studentController = require('./student.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { singleDocumentUpload } = require('../../middlewares/upload');
const {
  validateProfileUpdate,
  validateEducation,
  validateSkill,
  validateSkillUpdate,
  validateAchievement,
  validateProject,
  validateExperience,
  validateCertification,
  validateCareerGoal,
  validatePortfolioLinks,
} = require('./student.validation');

const router = express.Router();

router.use(authenticate);
router.use('/me', authorize('student'));

// --- Self-service (student's own profile) ---
router.get('/me', studentController.getMyProfile);
router.patch('/me', validateProfileUpdate, studentController.updateMyProfile);
router.get('/me/dashboard', studentController.getDashboard);

router.post('/me/education', validateEducation, studentController.addEducation);
router.patch('/me/education/:eduId', studentController.updateEducation);
router.delete('/me/education/:eduId', studentController.removeEducation);

router.post('/me/experience', validateExperience, studentController.addExperience);
router.patch('/me/experience/:experienceId', validateExperience, studentController.updateExperience);
router.delete('/me/experience/:experienceId', studentController.removeExperience);
router.put('/me/career-goal', validateCareerGoal, studentController.updateCareerGoal);

router.post('/me/skills', validateSkill, studentController.addSkill);
router.patch('/me/skills/:skillId', validateSkillUpdate, studentController.updateSkill);
router.delete('/me/skills/:skillId', studentController.removeSkill);

router.post('/me/achievements', validateAchievement, studentController.addAchievement);
router.delete('/me/achievements/:achievementId', studentController.removeAchievement);

router.post('/me/certifications', validateCertification, studentController.addCertification);
router.patch('/me/certifications/:certificationId', validateCertification, studentController.updateCertification);
router.delete('/me/certifications/:certificationId', studentController.removeCertification);

router.post('/me/resume', singleDocumentUpload('resume'), studentController.uploadResume);
router.get('/me/resume', studentController.getResume);
router.delete('/me/resume', studentController.deleteResume);

router.patch('/me/portfolio', validatePortfolioLinks, studentController.updatePortfolioLinks);
router.post('/me/portfolio/projects', validateProject, studentController.addProject);
router.patch('/me/portfolio/projects/:projectId', validateProject, studentController.updateProject);
router.delete('/me/portfolio/projects/:projectId', studentController.removeProject);
router.post('/me/portfolio/github-sync', studentController.syncGithub);

router.get('/me/saved-internships', studentController.getSavedInternships);
router.post('/me/saved-internships/:internshipId', studentController.saveInternship);
router.delete('/me/saved-internships/:internshipId', studentController.unsaveInternship);

// --- Admin / placement / mentor views ---
router.get('/', authorize('super_admin', 'college_admin', 'placement_officer', 'mentor'), studentController.list);
router.get('/:id', authorize('super_admin', 'college_admin', 'placement_officer', 'mentor'), studentController.getById);
router.patch('/:id', authorize('super_admin', 'college_admin', 'placement_officer'), studentController.updateStudentByAdmin);

module.exports = router;
