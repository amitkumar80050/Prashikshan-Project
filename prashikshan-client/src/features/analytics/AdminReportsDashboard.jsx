import { Users, Building2, School } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetAdminReportsQuery } from './analyticsApi';

export default function AdminReportsDashboard() {
  const { data, isLoading } = useGetAdminReportsQuery();

  if (isLoading) return <p className="text-ink-500">Loading platform reports…</p>;
  if (!data) return null;

  const { summary, usersByRole, collegeVerification, companyVerification, monthlySignups } = data;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Platform Reports</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardCard label="Total users" value={summary.totalUsers} icon={Users} accent="ink" />
        <DashboardCard label="Colleges" value={summary.totalColleges} icon={School} accent="teal" />
        <DashboardCard label="Companies" value={summary.totalCompanies} icon={Building2} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Users by role" type="bar" data={usersByRole} />
        <ChartCard title="New signups per month" type="line" data={monthlySignups} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="College verification status" type="doughnut" data={collegeVerification} />
        <ChartCard title="Company verification status" type="doughnut" data={companyVerification} />
      </div>
    </div>
  );
}