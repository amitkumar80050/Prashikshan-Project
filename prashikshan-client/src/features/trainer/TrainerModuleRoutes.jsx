import { Routes, Route } from 'react-router-dom';
import TrainerDashboard from './TrainerDashboard';
import TrainerAssessments from './TrainerAssessments';
import TrainerAttendance from './TrainerAttendance';
import TrainerAssignments from './TrainerAssignments';
import TrainerProfile from './TrainerProfile';
import TrainerLiveClasses from './TrainerLiveClasses';
import CourseDetailPage from './CourseDetailPage';
import CoursesPage from './CoursesPage';
import BatchesPage from './BatchesPage';
import CertificatesPage from './CertificatesPage';

export default function TrainerModuleRoutes() {
  return (
    <Routes>
      <Route index element={<TrainerDashboard />} />
      <Route path="dashboard" element={<TrainerDashboard />} />
      <Route path="profile" element={<TrainerProfile />} />
      <Route path="courses" element={<CoursesPage />} />
      <Route path="courses/:courseId" element={<CourseDetailPage />} />
      <Route path="batches" element={<BatchesPage />} />
      <Route path="attendance" element={<TrainerAttendance />} />
      <Route path="assignments" element={<TrainerAssignments />} />
      <Route path="assessments" element={<TrainerAssessments />} />
      <Route path="certificates" element={<CertificatesPage />} />
      <Route path="live-classes" element={<TrainerLiveClasses />} />
    </Routes>
  );
}