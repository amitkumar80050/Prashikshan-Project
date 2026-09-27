import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { baseApi } from '../../app/api/baseApi';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { Users, BookOpen, Building, CheckCircle } from 'lucide-react';

const collegeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCollegeDashboard: builder.query({
      query: (collegeId) => `/colleges/${collegeId}/dashboard`,
    }),
  }),
});
const { useGetCollegeDashboardQuery } = collegeApi;

export default function CollegeDashboardHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading } = useGetCollegeDashboardQuery(user?.college, { skip: !user?.college });

  if (!user?.college) {
    return (
      <div className="rounded-card border border-amber-100 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-900/20">
        <p className="text-sm text-amber-700 dark:text-amber-300">No college linked to your account yet.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">College Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </>
    );
  }

  const stats = data || {};
  const cards = [
    { label: 'Total Students', value: stats.totalStudents, icon: Users, href: '/college/students', accent: 'ink' },
    { label: 'Faculty', value: stats.totalFaculty, icon: BookOpen, href: '/college/faculty', accent: 'teal' },
    { label: 'Departments', value: stats.totalDepartments, icon: Building, href: '/college/departments', accent: 'amber' },
    { label: 'Verification Status', value: stats.isVerified ? 'Verified' : 'Pending', icon: CheckCircle, accent: stats.isVerified ? 'teal' : 'amber' },
  ];

  return (
    <>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">College Dashboard</h1>
      
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const accentClasses = {
            ink: 'text-ink-900 dark:text-white bg-ink-50 dark:bg-ink-800',
            teal: 'text-teal-900 dark:text-teal-100 bg-teal-50 dark:bg-teal-900/20',
            amber: 'text-amber-900 dark:text-amber-100 bg-amber-50 dark:bg-amber-900/20',
          };

          return (
            <div
              key={c.label}
              onClick={c.href ? () => navigate(c.href) : undefined}
              className={`rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900 transition-all duration-200 ${
                c.href ? 'cursor-pointer hover:shadow-lg hover:border-ink-300 dark:hover:border-ink-600 hover:-translate-y-1' : ''
              }`}
              role={c.href ? 'button' : undefined}
              tabIndex={c.href ? 0 : undefined}
              onKeyDown={c.href ? (e) => e.key === 'Enter' && navigate(c.href) : undefined}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-semibold text-ink-900 dark:text-white">{c.value}</p>
                  <p className="text-xs text-ink-400 dark:text-ink-500">{c.label}</p>
                </div>
                <div className={`rounded-card p-3 ${accentClasses[c.accent]}`}>
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-card border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-white">Quick Links</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/college/faculty')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            👨‍🏫 Faculty
          </button>
          <button
            onClick={() => navigate('/college/departments')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            🏢 Departments
          </button>
          <button
            onClick={() => navigate('/college/attendance')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            📋 Attendance
          </button>
          <button
            onClick={() => navigate('/college/notices')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700"
          >
            📢 Notices
          </button>
        </div>
      </div>
    </>
  );
}