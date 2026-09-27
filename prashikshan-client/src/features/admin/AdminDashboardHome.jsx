import { Users, School, Building2, UserCheck, ScrollText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardCard from '../../components/DashboardCard';
import { useGetSummaryQuery } from './adminApi';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetSummaryQuery();

  if (isLoading) return <p className="text-ink-500 dark:text-ink-400">Loading platform summary…</p>;
  if (isError) return <p className="text-red-600">Unable to load platform summary. Please refresh and try again.</p>;
  if (!data) return null;

  const stats = data;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">Super Admin Panel</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <DashboardCard
          label="Total users"
          value={stats.totalUsers || 0}
          icon={Users}
          accent="ink"
          href="/admin/users"
        />
        <DashboardCard
          label="Colleges pending"
          value={Math.max(0, (stats.totalColleges || 0) - (stats.verifiedColleges || 0))}
          icon={School}
          accent="amber"
          onClick={() => navigate('/admin/verification?type=colleges')}
        />
        <DashboardCard
          label="Companies pending"
          value={Math.max(0, (stats.totalCompanies || 0) - (stats.verifiedCompanies || 0))}
          icon={Building2}
          accent="amber"
          onClick={() => navigate('/admin/verification?type=companies')}
        />
        <DashboardCard
          label="Mentors pending"
          value={stats.pendingMentorApprovals || 0}
          icon={UserCheck}
          accent="amber"
          onClick={() => navigate('/admin/verification?type=mentors')}
        />
        <DashboardCard
          label="Audit events (7d)"
          value={stats.recentAuditCount || 0}
          icon={ScrollText}
          accent="teal"
          href="/admin/audit-logs"
        />
      </div>

      <div className="mt-6 rounded-card border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-white">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={() => navigate('/admin/announcements')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            📢 Send Announcement
          </button>
          <button
            onClick={() => navigate('/admin/verification')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            ✓ Review Pending
          </button>
          <button
            onClick={() => navigate('/admin/users')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            👥 Manage Users
          </button>
          <button
            onClick={() => navigate('/admin/settings')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            ⚙️ Settings
          </button>
        </div>
      </div>
    </div>
  );
}