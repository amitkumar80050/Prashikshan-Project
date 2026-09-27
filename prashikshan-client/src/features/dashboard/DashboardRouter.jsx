// src/features/dashboard/DashboardRouter.jsx
import useAuth from '../../hooks/useAuth';
import StudentDashboard from '../student/DashboardHome';
import CollegeAdminDashboard from '../college/CollegeDashboardHome';
import CompanyDashboard from '../company/CompanyDashboardHome';
import SuperAdminDashboard from '../admin/AdminDashboardHome';
import MentorDashboard from '../mentor/MentorDashboard';
import TrainerDashboard from '../trainer/TrainerDashboard';
import PlacementDashboard from '../analytics/PlacementDashboard';
import GenericRoleDashboard from './GenericRoleDashboard';

/**
 * Single entry point mounted at /dashboard. Renders the dashboard that
 * matches the signed-in user's actual role, pulling from that role's
 * real backend endpoints — not shared mock data.
 */
export default function DashboardRouter() {
  const { user } = useAuth();

  switch (user?.role) {
    case 'student':
      return <StudentDashboard />;
    case 'college_admin':
      return <CollegeAdminDashboard />;
    case 'company_hr':
      return <CompanyDashboard />;
    case 'recruiter':
      return <CompanyDashboard />;
    case 'super_admin':
      return <SuperAdminDashboard />;
    case 'trainer':
      return <TrainerDashboard />;
    case 'mentor':
      return <MentorDashboard />;
    case 'placement_officer':
      return <PlacementDashboard />;
    default:
      return <GenericRoleDashboard />;
  }
}
