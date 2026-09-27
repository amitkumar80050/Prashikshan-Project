const express = require('express');
const authRoutes = require('../modules/auth/auth.routes');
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



router.use('/auth', authRoutes);
router.use('/users', userRoutes);            // Phase 6
router.use('/students', studentRoutes);       // Phase 7
router.use('/colleges', collegeRoutes);       // Phase 8
router.use('/companies', companyRoutes); 
router.use('/jobs', jobRoutes);
router.use('/internships', internshipRoutes);
router.use('/candidates', candidateRoutes);
router.use('/interviews', interviewRoutes);

router.use('/mentors', mentorRoutes);         // Phase 10
router.use('/courses', courseRoutes);         // Phase 11
router.use('/batches', batchRoutes);
router.use('/trainers', trainerRoutes);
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
router.use('/meetings', meetingRoutes);

router.use('/certificates', certificateRoutes); // Phase 18
router.use('/analytics', analyticsRoutes);      // Phase 19
router.use('/admin', adminRoutes);              // Phase 20
router.use('/content', publicContentRoutes);
router.use('/search', searchRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/recommendations', recommendationRoutes);


router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', data: { uptime: process.uptime() } });
});

module.exports = router;