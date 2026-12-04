const express = require('express');
const authRoutes = require('../modules/auth/auth.routes');
const translationRoutes = require('../modules/translation/translation.routes');
const userRoutes = require('../modules/users/user.routes');
const router = express.Router();

const studentRoutes = require('../modules/students/student.routes');
const collegeRoutes = require('../modules/colleges/college.routes');
const companyRoutes = require('../modules/companies/company.routes');
const jobRoutes = require('../modules/jobs/job.routes');
const internshipRoutes = require('../modules/internships/internship.routes');
const candidateRoutes = require('../modules/candidates/candidate.routes');
const interviewRoutes = require('../modules/interviews/interview.routes');
const mentorRoutes = require('../modules/mentors/mentor.routes');
const courseRoutes = require('../modules/courses/course.routes');
const batchRoutes = require('../modules/batches/batch.routes');
const trainerRoutes = require('../modules/trainers/trainer.routes');
const assessmentRoutes = require('../modules/assessments/assessment.routes');
const assignmentRoutes = require('../modules/assignments/assignment.routes');
const trainingCertificateRoutes = require('../modules/training-certificates/trainingCertificate.routes');
const batchAttendanceRoutes = require('../modules/batch-attendance/batchAttendance.routes');
const learningDashboardRoutes = require('../modules/learning-dashboard/learningDashboard.routes');
const projectRoutes = require('../modules/projects/project.routes');
const aiRoutes = require('../modules/ai/ai.routes');
const driveRoutes = require('../modules/drives/drive.routes');
const driveController = require('../modules/drives/drive.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/rbac');
const chatRoutes = require('../modules/chats/chat.routes');
const notificationRoutes = require('../modules/notifications/notification.routes');
const forumRoutes = require('../modules/forums/forum.routes');
const meetingRoutes = require('../modules/meetings/meeting.routes');
const certificateRoutes = require('../modules/certificates/certificate.routes');
const analyticsRoutes = require('../modules/analytics/analytics.routes');
const adminRoutes = require('../modules/admin/admin.routes');
const publicContentRoutes = require('../modules/admin/public.routes');
const searchRoutes = require('../modules/search/search.routes');
const bookmarkRoutes = require('../modules/bookmarks/bookmark.routes');
const recommendationRoutes = require('../modules/recommendations/recommendation.routes');
const eventRoutes = require('../modules/events/event.routes');
const hackathonRoutes = require('../modules/hackathons/hackathon.routes');
const alumniRoutes = require('../modules/alumni/alumni.routes');
const gamificationRoutes = require('../modules/gamification/gamification.routes');



router.use('/auth', authRoutes);
router.use('/translation', translationRoutes);
router.use('/users', userRoutes);            // Phase 6
router.use('/students', studentRoutes);       // Phase 7
router.use('/colleges', collegeRoutes);       // Phase 8
router.use('/companies', companyRoutes); 
router.use('/drives', driveRoutes);
router.get('/placement/reports', authenticate, authorize('placement_officer', 'college_admin', 'super_admin'), driveController.getReports);
router.use('/jobs', jobRoutes);
router.use('/internships', internshipRoutes);
router.use('/candidates', candidateRoutes);
router.use('/interviews', interviewRoutes);

router.use('/mentors', mentorRoutes);         // Phase 10
router.use('/courses', courseRoutes);         // Phase 11
router.use('/batches', batchRoutes);
router.use('/trainers', trainerRoutes);
router.get('/training/institute', authenticate, authorize('trainer', 'college_admin', 'super_admin'), require('../modules/trainers/trainer.controller').getMyTrainerProfile);
router.put('/training/institute', authenticate, authorize('trainer', 'college_admin', 'super_admin'), require('../modules/trainers/trainer.controller').updateTrainerProfile);
router.use('/assessments', assessmentRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/training-certificates', trainingCertificateRoutes);
router.use('/batch-attendance', batchAttendanceRoutes);
router.use('/learning-dashboard', learningDashboardRoutes);



router.use('/internships', internshipRoutes); // Phase 12
router.use('/jobs', jobRoutes);                // Phase 13
router.use('/projects', projectRoutes);        // Phase 14
// router.use('/lms', lmsRoutes);                  // Phase 15
router.use('/ai', aiRoutes);                    // Phase 16
router.use('/chats', chatRoutes);               // Phase 17
router.use('/notifications', notificationRoutes);
router.use('/forums', forumRoutes);
router.use('/forum', forumRoutes);
router.use('/meetings', meetingRoutes);

router.use('/certificates', certificateRoutes); // Phase 18
router.use('/analytics', analyticsRoutes);      // Phase 19
router.use('/admin', adminRoutes);              // Phase 20
router.use('/content', publicContentRoutes);
router.use('/search', searchRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/teams', require('../modules/teams/team.routes')); // Phase 25: Team Collaboration
router.use('/events', eventRoutes); // Phase 30: Events & Webinar Module
router.use('/hackathons', hackathonRoutes); // Phase 31: Hackathon Module
router.use('/alumni', alumniRoutes); // Phase 32: Alumni Module
router.use('/gamification', gamificationRoutes); // Phase 34: Gamification Module
router.use('/resumes', require('../modules/resumes/resume.routes'));
router.use('/public', require('../modules/resumes/publicResume.routes'));


router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', data: { uptime: process.uptime() } });
});

module.exports = router;