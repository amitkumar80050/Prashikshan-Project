import { useNavigate } from 'react-router-dom';
import { useGetCompanyAnalyticsQuery } from '../analytics/analyticsApi';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function CompanyDashboardHome() {
  const navigate = useNavigate();
  const { data, isLoading } = useGetCompanyAnalyticsQuery();

  if (isLoading) {
    return (
      <>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">Company Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </>
    );
  }

  const stats = data?.summary || {};

  const cards = [
    { label: 'Job postings', value: stats.totalJobPostings || 0, onClick: () => navigate('/jobs/manage') },
    { label: 'Internship postings', value: stats.totalInternshipPostings || 0, onClick: () => navigate('/company/internships') },
    { label: 'Hire rate', value: `${stats.hireRate || 0}%`, onClick: () => navigate('/analytics/company') },
    { label: 'Avg. days to hire', value: stats.avgDaysToHire ?? '—', onClick: null },
  ];

  return (
    <>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">Company Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            onClick={c.onClick}
            className={`rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900 transition-all duration-200 ${
              c.onClick ? 'cursor-pointer hover:shadow-lg hover:border-ink-300 dark:hover:border-ink-600 hover:-translate-y-1' : ''
            }`}
            role={c.onClick ? 'button' : undefined}
            tabIndex={c.onClick ? 0 : undefined}
            onKeyDown={c.onClick ? (e) => e.key === 'Enter' && c.onClick() : undefined}
          >
            <p className="text-2xl font-semibold text-ink-900 dark:text-white">{c.value}</p>
            <p className="text-xs text-ink-400 dark:text-ink-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-card border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-white">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/company/internships/new')}
            className="rounded-card border border-accent-200 bg-accent-50 px-4 py-2 text-sm font-medium text-accent-700 transition-all hover:bg-accent-100 dark:border-accent-800 dark:bg-accent-900 dark:text-accent-200"
          >
            + Post New Internship
          </button>
          <button
            onClick={() => navigate('/company/internships')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white"
          >
            View All Postings
          </button>
        </div>
      </div>
    </>
  );
}
