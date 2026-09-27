import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Award, GraduationCap } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import useAuth from '../../hooks/useAuth';
import { useListMyApplicationsQuery } from '../internships/internshipsApi';
import { useGetStudentDashboardQuery } from './studentApi';

export default function DashboardHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: dashboardData, isLoading } = useGetStudentDashboardQuery();
  const { data: applicationsData } = useListMyApplicationsQuery();

  if (isLoading) {
    return <div className="text-ink-500">Loading dashboard…</div>;
  }

  const stats = dashboardData?.data || {};
  const applications = applicationsData?.data || [];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">
        Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          label="Active applications"
          value={applications.filter(a => ['applied', 'shortlisted', 'interviewing'].includes(a.status)).length}
          icon={Briefcase}
          accent="amber"
          href="/student/applications"
        />
        <DashboardCard
          label="Courses in progress"
          value={stats.coursesInProgress || 0}
          icon={GraduationCap}
          accent="ink"
          href="/learning"
        />
        <DashboardCard
          label="Certificates earned"
          value={stats.certificatesEarned || 0}
          icon={Award}
          accent="teal"
          href="/learning/certificates"
        />
      </div>

      {user?.role === 'student' && (
        <div className="mt-6">
          <InternshipSummaryCard applications={applications} />
        </div>
      )}
    </div>
  );
}

function InternshipSummaryCard({ applications }) {
  const navigate = useNavigate();
  const ongoing = applications.filter((a) => a.status === 'ongoing').length;
  const pending = applications.filter((a) =>
    ['applied', 'shortlisted', 'interviewing'].includes(a.status)
  ).length;

  return (
    <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
      <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-white">Internships</h3>
      <div className="flex flex-wrap gap-6">
        <div className="cursor-pointer" onClick={() => navigate('/student/applications')}>
          <p className="text-2xl font-semibold text-ink-900 dark:text-white">{applications.length}</p>
          <p className="text-xs text-ink-400">Total applied</p>
        </div>
        <div className="cursor-pointer" onClick={() => navigate('/student/applications?status=ongoing')}>
          <p className="text-2xl font-semibold text-teal-600">{ongoing}</p>
          <p className="text-xs text-ink-400">Ongoing</p>
        </div>
        <div className="cursor-pointer" onClick={() => navigate('/student/applications?status=pending')}>
          <p className="text-2xl font-semibold text-amber-600">{pending}</p>
          <p className="text-xs text-ink-400">In progress</p>
        </div>
      </div>
      <button
        onClick={() => navigate('/student/internships')}
        className="mt-3 inline-block text-xs font-medium text-accent-600 hover:underline dark:text-accent-400"
      >
        Browse internships →
      </button>
    </div>
  );
}