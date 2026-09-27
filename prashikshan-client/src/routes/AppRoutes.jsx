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
import PlacementDashboard from '../features/analytics/PlacementDashboard';
import StudentPerformanceDashboard from '../features/analytics/StudentPerformanceDashboard';
import DashboardRouter from '../features/dashboard/DashboardRouter';
import UserManagementPage from '../features/users/UserManagementPage';
import MyProfilePage from '../features/profile/MyProfilePage';
import MySettingsPage from '../features/profile/MySettingsPage';
import CalendarPage from '../features/meetings/CalendarPage';
import StudentProfilePage from '../features/student/StudentProfilePage';
import DepartmentsPage from '../features/college/DepartmentsPage';
import FacultyPage from '../features/college/FacultyPage';
import AttendancePage from '../features/college/AttendancePage';
import NoticesPage from '../features/college/NoticesPage';
import PlacementReportPage from '../features/college/PlacementReportPage';
import CompanyProfilePage from '../features/company/CompanyProfilePage';
import RecruitersPage from '../features/company/RecruitersPage';
import MentorDashboard from '../features/mentor/MentorDashboard';
import MenteesPage from '../features/mentor/MenteesPage';
import SessionsPage from '../features/mentor/SessionsPage';
import ProjectReviewsPage from '../features/mentor/ProjectReviewsPage';
import FeedbackPage from '../features/mentor/FeedbackPage';
import TrainerDashboard from '../features/trainer/TrainerDashboard';
import CoursesPage from '../features/trainer/CoursesPage';
import CourseDetailPage from '../features/trainer/CourseDetailPage';
import BatchesPage from '../features/trainer/BatchesPage';
import CertificatesPage from '../features/trainer/CertificatesPage';
import InternshipMarketplace from '../features/internships/InternshipMarketplace';

import InternshipApplicantsPage from '../features/internships/InternshipApplicantsPage';
import JobBoard from '../features/jobs/JobBoard';
import JobDetailPage from '../features/jobs/JobDetailPage';
import MyJobApplicationsPage from '../features/jobs/MyJobApplicationsPage';
import ManageJobsPage from '../features/jobs/ManageJobsPage';
import JobApplicantsPage from '../features/jobs/JobApplicantsPage';
import CandidateSearchPage from '../features/jobs/CandidateSearchPage';
import ProjectsListPage from '../features/projects/ProjectsListPage';
import ProjectDetailPage from '../features/projects/ProjectDetailPage';
import LearningDashboard from '../features/learning/LearningDashboard';
import CourseCatalog from '../features/learning/CourseCatalog';
import CoursePlayerPage from '../features/learning/CoursePlayerPage';
import AiHubPage from '../features/ai/AiHubPage';
import ChatPage from '../features/chat/ChatPage';
import ForumsPage from '../features/forums/ForumsPage';
import ForumThreadPage from '../features/forums/ForumThreadPage';
import InternshipAnalyticsDashboard from '../features/analytics/InternshipAnalyticsDashboard';
import CompanyAnalyticsDashboard from '../features/analytics/CompanyAnalyticsDashboard';
import AiReportsDashboard from '../features/analytics/AiReportsDashboard';
import AdminReportsDashboard from '../features/analytics/AdminReportsDashboard';
import AdminDashboard from '../features/admin/AdminDashboardHome';
import BookmarksPage from '../features/bookmarks/BookmarksPage';
import VerificationQueuePage from '../features/admin/VerificationQueuePage';
import AuditLogsPage from '../features/admin/AuditLogsPage';
import AnnouncementsPage from '../features/admin/AnnouncementsPage';
import PlatformSettingsPage from '../features/admin/PlatformSettingsPage';


export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route path="/verify-certificate/:certificateNumber" element={<VerifyCertificatePage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardRouter />} />
          <Route path="/profile" element={<MyProfilePage />} />
          <Route path="/settings" element={<MySettingsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/student/profile" element={<StudentProfilePage />} />

          <Route path="/projects" element={<ProjectsListPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/learning" element={<LearningDashboard />} />
          <Route path="/learning/catalog" element={<CourseCatalog />} />
          <Route path="/learning/courses/:courseId" element={<CoursePlayerPage />} />
          <Route path="/learning/certificates" element={<CertificatesPage />} />

          <Route element={<RoleRoute allowed={['super_admin', 'college_admin']} />}>
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['college_admin', 'super_admin']} />}>
            <Route path="/college/departments" element={<DepartmentsPage />} />
            <Route path="/college/faculty" element={<FacultyPage />} />
            <Route path="/college/placement" element={<PlacementReportPage />} />
            <Route path="/college/reports" element={<PlacementReportPage />} />
          </Route>
          <Route element={<RoleRoute allowed={['college_admin', 'super_admin', 'mentor', 'trainer', 'placement_officer']} />}>
            <Route path="/college/attendance" element={<AttendancePage />} />
            <Route path="/college/notices" element={<NoticesPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['placement_officer', 'college_admin']} />}>
          </Route>

          <Route element={<RoleRoute allowed={['company_hr', 'recruiter']} />}>
            <Route path="/company/dashboard" element={<CompanyDashboardHome />} />
            <Route path="/company/internships" element={<InternshipManagePage />} />
            <Route path="/company/internships/new" element={<InternshipFormPage />} />
            <Route path="/company/internships/:id/applicants" element={<ApplicantsPage />} />
            <Route path="/company/profile" element={<CompanyProfilePage />} />
            <Route path="/company/recruiters" element={<RecruitersPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['student']} />}>
            <Route path="/student/internships" element={<InternshipBrowsePage />} />
            <Route path="/student/internships/:id" element={<InternshipDetailPage />} />
            <Route path="/student/applications" element={<MyApplicationsPage />} />
            <Route path="/student/applications/:applicationId" element={<ApplicationDetailPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['mentor']} />}>
            <Route path="/mentor/dashboard" element={<MentorDashboard />} />
            <Route path="/mentor/mentees" element={<MenteesPage />} />
            <Route path="/mentor/sessions" element={<SessionsPage />} />
            <Route path="/mentor/projects" element={<ProjectReviewsPage />} />
            <Route path="/mentor/feedback" element={<FeedbackPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['trainer']} />}>
            <Route path="/trainer/*" element={<TrainerModuleRoutes />} />
            <Route path="/trainer/dashboard" element={<TrainerDashboard />} />
            <Route path="/trainer/courses" element={<CoursesPage />} />
            <Route path="/trainer/courses/:courseId" element={<CourseDetailPage />} />
            <Route path="/trainer/batches" element={<BatchesPage />} />
            <Route path="/trainer/certificates" element={<CertificatesPage />} />
          </Route>

          <Route path="/internships" element={<InternshipMarketplace />} />
          <Route path="/internships/mine" element={<MyApplicationsPage />} />
          <Route path="/internships/:internshipId" element={<InternshipDetailPage />} />
          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'placement_officer']} />}>
            <Route path="/internships/:internshipId/applicants" element={<InternshipApplicantsPage />} />
          </Route>

          <Route path="/jobs" element={<JobBoard />} />
          <Route path="/jobs/mine" element={<MyJobApplicationsPage />} />
          <Route path="/jobs/:jobId" element={<JobDetailPage />} />

          <Route element={<RoleRoute allowed={['company_hr', 'recruiter']} />}>
            <Route path="/jobs/manage" element={<ManageJobsPage />} />
            <Route path="/candidates" element={<CandidateSearchPage />} />
          </Route>
          <Route element={<RoleRoute allowed={['company_hr', 'recruiter', 'placement_officer']} />}>
            <Route path="/jobs/:jobId/applicants" element={<JobApplicantsPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['alumni']} />}>
          </Route>

            <Route element={<RoleRoute allowed={['placement_officer', 'college_admin', 'company_hr', 'super_admin']} />}>
            <Route path="/analytics/internships" element={<InternshipAnalyticsDashboard />} />
          </Route>

          <Route element={<RoleRoute allowed={['company_hr', 'recruiter']} />}>
            <Route path="/analytics/company" element={<CompanyAnalyticsDashboard />} />
          </Route>

          <Route element={<RoleRoute allowed={['super_admin']} />}>
            <Route path="/analytics/ai-reports" element={<AiReportsDashboard />} />
            <Route path="/analytics/admin-reports" element={<AdminReportsDashboard />} />
          </Route>

          <Route element={<RoleRoute allowed={['super_admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/verification" element={<VerificationQueuePage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
            <Route path="/admin/announcements" element={<AnnouncementsPage />} />
            <Route path="/admin/settings" element={<PlatformSettingsPage />} />
          </Route>
          
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/ai" element={<AiHubPage />} />
          <Route path="/analytics/placements" element={<PlacementDashboard />} />
          <Route path="/analytics/my-performance" element={<StudentPerformanceDashboard />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:chatId" element={<ChatPage />} />
          <Route path="/forums" element={<ForumsPage />} />
          <Route path="/forums/:threadId" element={<ForumThreadPage />} />

        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}


