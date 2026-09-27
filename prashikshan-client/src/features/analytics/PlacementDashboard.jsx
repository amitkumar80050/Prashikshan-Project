import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetPlacementAnalyticsQuery } from './analyticsApi';

export default function PlacementDashboard() {
  const { data, isLoading } = useGetPlacementAnalyticsQuery();

  if (isLoading) return <p className="text-ink-500">Loading placement analytics…</p>;
  if (!data) return null;

  const { summary, statusBreakdown, monthlyPlacementsTrend, topCompanies } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardCard label="Total applications" value={summary.totalApplications} accent="ink" />
        <DashboardCard label="Total placed" value={summary.totalPlaced} accent="teal" />
        <DashboardCard label="Placement rate" value={`${summary.placementRate}%`} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Applications by status" type="doughnut" data={statusBreakdown} />
        <ChartCard title="Placements per month" type="line" data={monthlyPlacementsTrend} />
      </div>

      <ChartCard title="Top hiring companies" type="bar" data={topCompanies} />
    </div>
  );
}