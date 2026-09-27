import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetInternshipAnalyticsQuery } from './analyticsApi';

export default function InternshipAnalyticsDashboard() {
  const { data, isLoading } = useGetInternshipAnalyticsQuery();

  if (isLoading) return <p className="text-ink-500">Loading internship analytics…</p>;
  if (!data) return null;

  const { summary, statusBreakdown, modeBreakdown } = data;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Internship Analytics</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DashboardCard label="Total internships" value={summary.totalInternships} accent="ink" />
        <DashboardCard label="Completion rate" value={`${summary.completionRate}%`} accent="teal" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Applications by status" type="doughnut" data={statusBreakdown} />
        <ChartCard title="Internships by mode" type="bar" data={modeBreakdown} />
      </div>
    </div>
  );
}