import { Routes, Route } from 'react-router-dom';
import TrainerDashboard from './TrainerDashboard';
import TrainerCourses from './TrainerCourses';
import TrainerBatches from './TrainerBatches';
import TrainerAssessments from './TrainerAssessments';
import TrainerCertificates from './TrainerCertificates';

export default function TrainerModuleRoutes() {
  return (
    <Routes>
      <Route index element={<TrainerDashboard />} />
      <Route path="courses" element={<TrainerCourses />} />
      <Route path="batches" element={<TrainerBatches />} />
      <Route path="assessments" element={<TrainerAssessments />} />
      <Route path="certificates" element={<TrainerCertificates />} />
    </Routes>
  );
}