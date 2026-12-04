const express = require('express');
const companyController = require('./company.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { validateCreateCompany } = require('./company.validation');

const router = express.Router();

router.use(authenticate);

router.get('/me', companyController.getMyCompany);
router.post('/', authorize('company_hr', 'super_admin'), validateCreateCompany, companyController.create);
router.get('/', companyController.list);
router.get('/:id', companyController.getById);
router.put('/:id', authorize('company_hr', 'super_admin'), companyController.update);
router.patch('/:id', authorize('company_hr', 'super_admin'), companyController.update);
router.post('/:id/verify', authorize('company_hr', 'super_admin'), companyController.submitVerification);
router.patch('/:id/verify', authorize('super_admin'), companyController.verify);

router.get('/:id/team', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listTeam);
router.post('/:id/team', authorize('company_hr', 'super_admin'), companyController.inviteTeamMember);
router.patch('/:id/team/:userId', authorize('company_hr', 'super_admin'), companyController.updateTeamMember);
router.delete('/:id/team/:userId', authorize('company_hr', 'super_admin'), companyController.removeTeamMember);

router.get('/:id/jobs', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listCompanyJobs);
router.post('/:id/jobs', authorize('company_hr', 'recruiter', 'super_admin'), companyController.createCompanyJob);
router.put('/:id/jobs/:jobId', authorize('company_hr', 'recruiter', 'super_admin'), companyController.updateCompanyJob);

router.get('/:id/internships', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listCompanyInternships);
router.post('/:id/internships', authorize('company_hr', 'recruiter', 'super_admin'), companyController.createCompanyInternship);
router.put('/:id/internships/:internshipId', authorize('company_hr', 'recruiter', 'super_admin'), companyController.updateCompanyInternship);

router.get('/:id/projects', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listCompanyProjects);
router.post('/:id/projects', authorize('company_hr', 'recruiter', 'super_admin'), companyController.createCompanyProject);
router.put('/:id/projects/:projectId', authorize('company_hr', 'recruiter', 'super_admin'), companyController.updateCompanyProject);

router.get('/:id/candidates', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listCompanyCandidates);
router.patch('/:id/candidates', authorize('company_hr', 'recruiter', 'super_admin'), companyController.updateCompanyCandidateStage);

router.get('/:id/interviews', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listCompanyInterviews);
router.post('/:id/interviews', authorize('company_hr', 'recruiter', 'super_admin'), companyController.scheduleCompanyInterview);

router.get('/:id/mentorships', authorize('company_hr', 'recruiter', 'super_admin'), companyController.listCompanyMentorships);
router.post('/:id/mentorships', authorize('company_hr', 'recruiter', 'super_admin'), companyController.createCompanyMentorship);

router.get('/:id/analytics', authorize('company_hr', 'recruiter', 'super_admin'), companyController.getCompanyAnalytics);

router.get('/:id/recruiters', authorize('company_hr', 'super_admin'), companyController.listRecruiters);
router.post('/:id/recruiters', authorize('company_hr', 'super_admin'), companyController.inviteRecruiter);
router.delete('/:id/recruiters/:userId', authorize('company_hr', 'super_admin'), companyController.removeRecruiter);
router.get('/:id/mentors', authorize('company_hr', 'super_admin'), companyController.listCompanyMentors);
router.post('/:id/mentors', authorize('company_hr', 'super_admin'), companyController.inviteCompanyMentor);

module.exports = router;