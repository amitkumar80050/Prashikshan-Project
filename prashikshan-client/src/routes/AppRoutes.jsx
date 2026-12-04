import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';

import UnauthorizedPage from './UnauthorizedPage';
import NotFoundPage from './NotFoundPage';
import TrainerModuleRoutes from '../features/trainer/TrainerModuleRoutes';
import InternshipBrowsePage from '../features/student/internships/InternshipBrowsePage';
import InternshipDetailPage from '../features/student/internships/InternshipDetailPage';
import MyApplicationsPage from '../features/student/internships/MyApplicationsPage';
import ApplicationDetailPage from '../features/student/internships/ApplicationDetailPage';
import CompanyDashboardHome from '../features/company/CompanyDashboardHome';
import InternshipManagePage from '../features/company/internships/InternshipManagePage';
import InternshipFormPage from '../features/company/internships/InternshipFormPage';
import ApplicantsPage from '../features/company/internships/ApplicantsPage';
import VerifyCertificatePage from '../features/certificates/VerifyCertificatePage';
import CertificateWallet from '../features/certificates/CertificateWallet';
import CertificateDetailPage from '../features/certificates/CertificateDetailPage';
import CertificatesPage from '../features/trainer/CertificatesPage';
import PlacementDashboard from '../features/analytics/PlacementDashboard';
import StudentPerformanceDashboard from '../features/analytics/StudentPerformanceDashboard';
import DashboardRouter from '../features/dashboard/DashboardRouter';
import UserManagementPage from '../features/admin/UserManagementPage';
import AdminContentPage from '../features/admin/AdminContentPage';
import AdminReportsPage from '../features/admin/AdminReportsPage';
import RolesPermissionsPage from '../features/admin/RolesPermissionsPage';
import ReportsComplaintsPage from '../features/admin/ReportsComplaintsPage';
import MyProfilePage from '../features/profile/MyProfilePage';
import MySettingsPage from '../features/profile/MySettingsPage';
import CalendarPage from '../features/meetings/CalendarPage';
import StudentProfilePage from '../features/student/StudentProfilePage';
import StudentDashboardHome from '../features/student/DashboardHome';
import StudentSkillsPage from '../features/student/StudentSkillsPage';
import StudentExperiencePage from '../features/student/StudentExperiencePage';
import StudentProjectsPage from '../features/student/StudentProjectsPage';
import StudentCalendarPage from '../features/student/StudentCalendarPage';
import DepartmentsPage from '../features/college/DepartmentsPage';
import FacultyPage from '../features/college/FacultyPage';
import CollegeDashboardHome from '../features/college/CollegeDashboardHome';
import StudentsPage from '../features/college/StudentsPage';
import TrainingPage from '../features/college/TrainingPage';
import CompaniesPage from '../features/college/CompaniesPage';
import AttendancePage from '../features/college/AttendancePage';
import NoticesPage from '../features/college/NoticesPage';
import PlacementReportPage from '../features/college/PlacementReportPage';
import CompanyProfilePage from '../features/company/CompanyProfilePage';
import CompanySetupPage from '../features/company/CompanySetupPage';
import RecruitersPage from '../features/company/RecruitersPage';
import CompanyMentorsPage from '../features/company/CompanyMentorsPage';
import CompanyJobsPage from '../features/company/CompanyJobsPage';
import CompanyProjectsPage from '../features/company/CompanyProjectsPage';
import CompanyCandidatesPage from '../features/company/CompanyCandidatesPage';
import CompanyAnalyticsPage from '../features/company/CompanyAnalyticsPage';
import DriveDashboardPage from '../features/placement/DriveDashboardPage';
import DriveDetailPage from '../features/placement/DriveDetailPage';
import EligibleStudentsPage from '../features/placement/EligibleStudentsPage';
import DriveApplicationsPage from '../features/placement/DriveApplicationsPage';
import DriveInterviewsPage from '../features/placement/DriveInterviewsPage';
import DriveOffersPage from '../features/placement/DriveOffersPage';
import PlacementReportsPage from '../features/placement/PlacementReportsPage';
import MentorDashboard from '../features/mentor/MentorDashboard';
import MentorCalendarPage from '../features/mentor/MentorCalendarPage';
import MenteesPage from '../features/mentor/MenteesPage';
import SessionsPage from '../features/mentor/SessionsPage';
import ProjectReviewsPage from '../features/mentor/ProjectReviewsPage';
import FeedbackPage from '../features/mentor/FeedbackPage';
import MentorMarketplacePage from '../features/mentor/MentorMarketplacePage';
import MentorDetailPage from '../features/mentor/MentorDetailPage';
import MentorBookingPage from '../features/mentor/MentorBookingPage';
import MentorReviewsPage from '../features/mentor/MentorReviewsPage';
import MentorProfilePage from '../features/mentor/MentorProfilePage';
import InternshipMarketplace from '../features/internships/InternshipMarketplace';

import InternshipApplicantsPage from '../features/internships/InternshipApplicantsPage';
import JobBoard from '../features/jobs/JobBoard';
import JobDetailPage from '../features/jobs/JobDetailPage';
import MyJobApplicationsPage from '../features/jobs/MyJobApplicationsPage';
import ManageJobsPage from '../features/jobs/ManageJobsPage';
import RecruitmentPipelinePage from '../features/jobs/RecruitmentPipelinePage';
import CandidateSearchPage from '../features/jobs/CandidateSearchPage';
import ProjectsListPage from '../features/projects/ProjectsListPage';
import ProjectDetailPage from '../features/projects/ProjectDetailPage';
import TeamsPage from '../features/teams/TeamsPage';
import TeamDetailPage from '../features/teams/TeamDetailPage';
import LearningDashboard from '../features/learning/LearningDashboard';

import CourseCatalog from '../features/learning/CourseCatalog';
import CoursePlayerPage from '../features/learning/CoursePlayerPage';
import AiHubPage from '../features/ai/AiHubPage';
import ChatPage from '../features/chat/ChatPage';
import ForumsPage from '../features/forums/ForumsPage';
import QuestionDetailPage from '../features/forums/QuestionDetailPage';
import CreateQuestionPage from '../features/forums/CreateQuestionPage';
import ForumModerationPage from '../features/forums/ForumModerationPage';
import GamificationDashboardPage from '../features/gamification/GamificationDashboardPage';
import BadgesPage from '../features/gamification/BadgesPage';
import LeaderboardPage from '../features/gamification/LeaderboardPage';
import ChallengesPage from '../features/gamification/ChallengesPage';
import InternshipAnalyticsDashboard from '../features/analytics/InternshipAnalyticsDashboard';
import CompanyAnalyticsDashboard from '../features/analytics/CompanyAnalyticsDashboard';
import AiReportsDashboard from '../features/analytics/AiReportsDashboard';
import AdminReportsDashboard from '../features/analytics/AdminReportsDashboard';
import AnalyticsHubPage from '../features/analytics/AnalyticsHubPage';
import AdminDashboard from '../features/admin/AdminDashboardHome';
import BookmarksPage from '../features/bookmarks/BookmarksPage';
import VerificationQueuePage from '../features/admin/VerificationQueuePage';
import AuditLogsPage from '../features/admin/AuditLogsPage';
import AnnouncementsPage from '../features/admin/AnnouncementsPage';
import PlatformSettingsPage from '../features/admin/PlatformSettingsPage';
import NotificationCenterPage from '../features/notifications/NotificationCenterPage';
import EventsPage from '../features/events/EventsPage';
import EventDetailPage from '../features/events/EventDetailPage';
import EventFormPage from '../features/events/EventFormPage';
import EventAttendancePage from '../features/events/EventAttendancePage';
import HackathonListPage from '../features/hackathons/HackathonListPage';
import HackathonDetailPage from '../features/hackathons/HackathonDetailPage';
import HackathonTeamWorkspacePage from '../features/hackathons/HackathonTeamWorkspacePage';
import HackathonSubmissionPage from '../features/hackathons/HackathonSubmissionPage';
import HackathonJudgePanelPage from '../features/hackathons/HackathonJudgePanelPage';
import HackathonLeaderboardPage from '../features/hackathons/HackathonLeaderboardPage';
import HackathonFormPage from '../features/hackathons/HackathonFormPage';
import AlumniDirectoryPage from '../features/alumni/AlumniDirectoryPage';
import AlumniProfilePage from '../features/alumni/AlumniProfilePage';
import AlumniProfileEditPage from '../features/alumni/AlumniProfileEditPage';
import AlumniReferralsPage from '../features/alumni/AlumniReferralsPage';
import AlumniConnectionsPage from '../features/alumni/AlumniConnectionsPage';
import AlumniStoriesPage from '../features/alumni/AlumniStoriesPage';
import SearchResultsPage from '../features/search/SearchResultsPage';

import PublicLayout from '../layouts/PublicLayout';
import HomePage from '../features/public/HomePage';
import AboutPage from '../features/public/AboutPage';
import FeaturesPage from '../features/public/FeaturesPage';
import HowItWorksPage from '../features/public/HowItWorksPage';
import PublicOpportunitiesPage from '../features/public/PublicOpportunitiesPage';
import FaqPage from '../features/public/FaqPage';
import ContactPage from '../features/public/ContactPage';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage';
import ResetPasswordPage from '../features/auth/ResetPasswordPage';
import VerifyOtpPage from '../features/auth/VerifyOtpPage';
import ResumeBuilderPage from '../features/resume/ResumeBuilderPage';
import PublicResumePage from '../features/resume/PublicResumePage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Marketing & Discovery Portal (Module 6) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/opportunities" element={<PublicOpportunitiesPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Authentication & Account Recovery (Module 7) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
      </Route>
      <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
      <Route path="/verify-certificate/:certificateNumber" element={<VerifyCertificatePage />} />
      <Route path="/public/resumes/:shareToken" element={<PublicResumePage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardRouter />} />
          <Route path="/profile" element={<MyProfilePage />} />
          <Route path="/settings" element={<MySettingsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/mentors" element={<MentorMarketplacePage />} />
          <Route path="/mentors/:mentorId" element={<MentorDetailPage />} />
          <Route path="/mentors/:mentorId/book" element={<MentorBookingPage />} />
          <Route path="/mentors/:mentorId/reviews" element={<MentorReviewsPage />} />
          <Route element={<RoleRoute allowed={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboardHome />} />
            <Route path="/student/profile" element={<StudentProfilePage />} />
            <Route path="/student/skills" element={<StudentSkillsPage />} />
            <Route path="/student/experience" element={<StudentExperiencePage />} />
            <Route path="/student/projects" element={<StudentProjectsPage />} />
            <Route path="/student/calendar" element={<StudentCalendarPage />} />
            <Route path="/resume" element={<ResumeBuilderPage />} />
            <Route path="/student/resume" element={<ResumeBuilderPage />} />
          </Route>

          <Route path="/projects" element={<ProjectsListPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/:teamId" element={<TeamDetailPage />} />
          <Route path="/learning" element={<LearningDashboard />} />

          <Route path="/learning/catalog" element={<CourseCatalog />} />
          <Route path="/learning/courses/:courseId" element={<CoursePlayerPage />} />
          <Route path="/learning/certificates" element={<CertificatesPage />} />
          <Route path="/certificates" element={<CertificateWallet />} />
          <Route path="/certificates/:id" element={<CertificateDetailPage />} />

          <Route element={<RoleRoute allowed={['super_admin', 'college_admin']} />}>
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['college_admin', 'super_admin']} />}>
            <Route path="/college/dashboard" element={<CollegeDashboardHome />} />
            <Route path="/college/students" element={<StudentsPage />} />
            <Route path="/college/departments" element={<DepartmentsPage />} />
            <Route path="/college/faculty" element={<FacultyPage />} />
            <Route path="/college/training" element={<TrainingPage />} />
            <Route path="/college/companies" element={<CompaniesPage />} />
            <Route path="/college/placements" element={<PlacementReportPage />} />
            <Route path="/college/reports" element={<PlacementReportPage />} />
          </Route>
          <Route element={<RoleRoute allowed={['college_admin', 'super_admin', 'mentor', 'trainer', 'placement_officer']} />}>
            <Route path="/college/attendance" element={<AttendancePage />} />
            <Route path="/college/notices" element={<NoticesPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['placement_officer', 'college_admin', 'super_admin']} />}>
            <Route path="/placement/drives" element={<DriveDashboardPage />} />
            <Route path="/placement/drives/:id" element={<DriveDetailPage />} />
            <Route path="/placement/students" element={<EligibleStudentsPage />} />
            <Route path="/placement/applications" element={<DriveApplicationsPage />} />
            <Route path="/placement/interviews" element={<DriveInterviewsPage />} />
            <Route path="/placement/offers" element={<DriveOffersPage />} />
            <Route path="/placement/reports" element={<PlacementReportsPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['company_hr']} />}>
            <Route path="/company/setup" element={<CompanySetupPage />} />
          </Route>
          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'super_admin']} />}>
            <Route path="/company/dashboard" element={<CompanyDashboardHome />} />
            <Route path="/company/jobs" element={<CompanyJobsPage />} />
            <Route path="/company/projects" element={<CompanyProjectsPage />} />
            <Route path="/company/candidates" element={<CompanyCandidatesPage />} />
            <Route path="/company/analytics" element={<CompanyAnalyticsPage />} />
            <Route path="/company/internships" element={<InternshipManagePage />} />
            <Route path="/company/internships/new" element={<InternshipFormPage />} />
            <Route path="/company/internships/:id/applicants" element={<ApplicantsPage />} />
          </Route>
          <Route element={<RoleRoute allowed={['company_hr', 'super_admin']} />}>
            <Route path="/company/profile" element={<CompanyProfilePage />} />
            <Route path="/company/recruiters" element={<RecruitersPage />} />
            <Route path="/company/mentors" element={<CompanyMentorsPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['student']} />}>
            <Route path="/student/internships" element={<InternshipBrowsePage />} />
            <Route path="/student/internships/:id" element={<InternshipDetailPage />} />
            <Route path="/student/applications" element={<MyApplicationsPage />} />
            <Route path="/student/applications/:applicationId" element={<ApplicationDetailPage />} />
            <Route path="/student/tracking/:applicationId" element={<ApplicationDetailPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['mentor']} />}>
            <Route path="/mentor/dashboard" element={<MentorDashboard />} />
            <Route path="/mentor/profile" element={<MentorProfilePage />} />
            <Route path="/mentor/mentees" element={<MenteesPage />} />
            <Route path="/mentor/sessions" element={<SessionsPage />} />
            <Route path="/mentor/calendar" element={<MentorCalendarPage />} />
            <Route path="/mentor/projects" element={<ProjectReviewsPage />} />
            <Route path="/mentor/reviews" element={<ProjectReviewsPage />} />
            <Route path="/mentor/feedback" element={<FeedbackPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['trainer']} />}>
            <Route path="/trainer/*" element={<TrainerModuleRoutes />} />
          </Route>

          <Route path="/internships" element={<InternshipMarketplace />} />
          <Route path="/internships/mine" element={<MyApplicationsPage />} />
          <Route path="/internships/:internshipId" element={<InternshipDetailPage />} />
          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'placement_officer', 'super_admin']} />}>
            <Route path="/internships/:internshipId/applicants" element={<InternshipApplicantsPage />} />
          </Route>

          <Route path="/jobs" element={<JobBoard />} />
          <Route path="/jobs/mine" element={<MyJobApplicationsPage />} />
          <Route path="/jobs/:jobId" element={<JobDetailPage />} />

          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'super_admin']} />}>
            <Route path="/jobs/manage" element={<ManageJobsPage />} />
            <Route path="/candidates" element={<CandidateSearchPage />} />
          </Route>
          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'placement_officer', 'super_admin']} />}>
            <Route path="/jobs/:jobId/applicants" element={<RecruitmentPipelinePage />} />
          </Route>

          <Route element={<RoleRoute allowed={['alumni']} />}>
          </Route>

            <Route element={<RoleRoute allowed={['placement_officer', 'college_admin', 'company_hr', 'super_admin']} />}>
            <Route path="/analytics/internships" element={<InternshipAnalyticsDashboard />} />
          </Route>

          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'super_admin']} />}>
            <Route path="/analytics/company" element={<CompanyAnalyticsDashboard />} />
          </Route>

          <Route element={<RoleRoute allowed={['super_admin']} />}>
            <Route path="/analytics/ai-reports" element={<AiReportsDashboard />} />
            <Route path="/analytics/admin-reports" element={<AdminReportsDashboard />} />
          </Route>

          <Route element={<RoleRoute allowed={['super_admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/verification" element={<VerificationQueuePage />} />
            <Route path="/admin/content" element={<AdminContentPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/roles" element={<RolesPermissionsPage />} />
            <Route path="/admin/complaints" element={<ReportsComplaintsPage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
            <Route path="/admin/announcements" element={<AnnouncementsPage />} />
            <Route path="/admin/settings" element={<PlatformSettingsPage />} />
          </Route>
          
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/ai" element={<AiHubPage />} />
          <Route path="/analytics" element={<AnalyticsHubPage />} />
          <Route path="/reports" element={<AnalyticsHubPage />} />
          <Route path="/analytics/placements" element={<PlacementDashboard />} />
          <Route path="/analytics/my-performance" element={<StudentPerformanceDashboard />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:chatId" element={<ChatPage />} />
          <Route path="/notifications" element={<NotificationCenterPage />} />
          <Route path="/notifications/preferences" element={<NotificationCenterPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/create" element={<EventFormPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/events/:id/edit" element={<EventFormPage />} />
          <Route path="/events/:id/attendance" element={<EventAttendancePage />} />
          <Route path="/events/calendar" element={<EventsPage />} />

          {/* Hackathons Module */}
          <Route path="/hackathons" element={<HackathonListPage />} />
          <Route path="/hackathons/create" element={<HackathonFormPage />} />
          <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
          <Route path="/hackathons/:id/edit" element={<HackathonFormPage />} />
          <Route path="/hackathons/:id/teams/:teamId" element={<HackathonTeamWorkspacePage />} />
          <Route path="/hackathons/:id/submit" element={<HackathonSubmissionPage />} />
          <Route path="/hackathons/:id/judge" element={<HackathonJudgePanelPage />} />
          <Route path="/hackathons/:id/leaderboard" element={<HackathonLeaderboardPage />} />

          {/* Alumni Module */}
          <Route path="/alumni" element={<AlumniDirectoryPage />} />
          <Route path="/alumni/:id" element={<AlumniProfilePage />} />
          <Route path="/alumni/profile/edit" element={<AlumniProfileEditPage />} />
          <Route path="/alumni/referrals" element={<AlumniReferralsPage />} />
          <Route path="/alumni/connections" element={<AlumniConnectionsPage />} />
          <Route path="/alumni/stories" element={<AlumniStoriesPage />} />

          {/* Discussion Forum Module */}
          <Route path="/forums" element={<ForumsPage />} />
          <Route path="/forum" element={<ForumsPage />} />
          <Route path="/forums/ask" element={<CreateQuestionPage />} />
          <Route path="/forum/ask" element={<CreateQuestionPage />} />
          <Route path="/forums/moderation" element={<ForumModerationPage />} />
          <Route path="/forums/:id" element={<QuestionDetailPage />} />
          <Route path="/forum/questions/:id" element={<QuestionDetailPage />} />
          <Route path="/forums/:threadId" element={<QuestionDetailPage />} />

          {/* Gamification Module */}
          <Route path="/gamification" element={<GamificationDashboardPage />} />
          <Route path="/gamification/badges" element={<BadgesPage />} />
          <Route path="/gamification/leaderboard" element={<LeaderboardPage />} />
          <Route path="/gamification/challenges" element={<ChallengesPage />} />
          <Route path="/rewards" element={<GamificationDashboardPage />} />

          {/* Global Search Module */}
          <Route path="/search" element={<SearchResultsPage />} />

        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
