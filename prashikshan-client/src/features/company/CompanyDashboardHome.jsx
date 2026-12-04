import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, Building2, CalendarDays, FolderKanban, GraduationCap, Users } from 'lucide-react';
import { useGetCompanyAnalyticsQuery } from '../analytics/analyticsApi';
import { SkeletonCard } from '../../components/ui/Skeleton';
import useAuth from '../../hooks/useAuth';
import { useGetMyCompanyQuery } from './companyApi';

export default function CompanyDashboardHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useGetCompanyAnalyticsQuery(undefined, { skip: !user?.company });
  const { data: companyResponse } = useGetMyCompanyQuery();
  const company = companyResponse?.data;

  if (!user?.company) {
    return (
      <section className="mx-auto max-w-2xl border-y border-ink-200 py-10 dark:border-ink-800">
        <Building2 size={28} className="mb-4 text-accent-600" />
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Set up your company workspace</h1>
        <p className="mt-2 text-sm text-ink-500">Register your organization to manage its team, hiring, and industry opportunities.</p>
        {user?.role === 'company_hr' ? (
          <Link to="/company/setup" className="mt-5 inline-flex rounded-card bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-700">Register company</Link>
        ) : (
          <p className="mt-5 text-sm text-ink-600 dark:text-ink-300">Ask your company administrator to link your recruiter account.</p>
        )}
      </section>
    );
  }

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

  if (isError) {
    return <div role="alert" className="border-y border-red-200 py-5 text-sm text-red-700 dark:border-red-900 dark:text-red-300">Could not load company analytics. <button type="button" onClick={refetch} className="font-semibold underline">Retry</button></div>;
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">{company?.name || 'Company Dashboard'}</h1>
          <p className="mt-1 text-sm text-ink-500">Talent and industry engagement workspace</p>
        </div>
        <span className={`rounded-card border px-3 py-1.5 text-xs font-semibold ${company?.isVerified ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300' : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200'}`}>
          {company?.isVerified ? 'Verified' : 'Verification pending'}
        </span>
      </div>
      {!company?.isVerified && <p className="mb-5 border-l-2 border-amber-500 py-1 pl-3 text-sm text-ink-600 dark:text-ink-300">Your organization is awaiting verification. You can prepare drafts while review is pending.</p>}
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
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-500">Workspace</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ...(user.role === 'company_hr' ? [
              { label: 'Company profile', detail: 'Organization details and verification', to: '/company/profile', icon: Building2 },
              { label: 'Team', detail: 'Manage recruiter access', to: '/company/recruiters', icon: Users },
              { label: 'Mentorship', detail: 'Invite company experts to mentor students', to: '/company/mentors', icon: GraduationCap },
            ] : []),
            { label: 'Internships', detail: 'Publish roles and review applicants', to: '/company/internships', icon: GraduationCap },
            { label: 'Candidates', detail: 'Search and manage your pipeline', to: '/candidates', icon: Users },
            { label: 'Projects', detail: 'Create industry project opportunities', to: '/projects', icon: FolderKanban },
            { label: 'Interviews', detail: 'Review your interview calendar', to: '/calendar', icon: CalendarDays },
            { label: 'Analytics', detail: 'Track hiring activity and outcomes', to: '/analytics/company', icon: BarChart3 },
          ].map(({ label, detail, to, icon: Icon }) => (
            <Link key={label} to={to} className="flex min-w-0 items-start gap-3 border border-ink-100 bg-white p-4 transition-colors hover:border-accent-400 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-accent-700">
              <Icon size={18} className="mt-0.5 shrink-0 text-accent-700 dark:text-accent-300" />
              <span className="min-w-0"><span className="block text-sm font-semibold text-ink-900 dark:text-white">{label}</span><span className="mt-1 block text-xs text-ink-500">{detail}</span></span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
