import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetCompanyAnalyticsQuery } from './analyticsApi';

export default function CompanyAnalyticsDashboard() {
  const { data, isLoading } = useGetCompanyAnalyticsQuery();

  if (isLoading) return <p className="text-ink-500">Loading company analytics…</p>;
  if (!data) return null;

  const { summary, applicationVolumeTrend } = data;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Recruitment Analytics</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard label="Job postings" value={summary.totalJobPostings} accent="ink" />
        <DashboardCard label="Internship postings" value={summary.totalInternshipPostings} accent="ink" />
        <DashboardCard label="Hire rate" value={`${summary.hireRate}%`} accent="teal" />
        <DashboardCard
          label="Avg. days to hire"
          value={summary.avgDaysToHire != null ? summary.avgDaysToHire : '—'}
          accent="amber"
        />
      </div>

      <ChartCard title="Applications received per month" type="line" data={applicationVolumeTrend} />
    </div>
  );
}