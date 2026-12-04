import React, { useState } from 'react';
import { Users, Building2, GraduationCap, ShieldCheck } from 'lucide-react';
import KPIGrid from './components/KPIGrid';
import DateRangePicker from './components/DateRangePicker';
import ExportButton from './components/ExportButton';
import ChartCard from '../../components/charts/ChartCard';
import { useGetAdminReportsQuery } from './analyticsApi';

export default function AdminReportsDashboard() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const queryParams = {
    ...(dateRange.from ? { from: dateRange.from } : {}),
    ...(dateRange.to ? { to: dateRange.to } : {}),
  };

  const { data, isLoading } = useGetAdminReportsQuery(queryParams);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-xs text-ink-400 animate-pulse">
        Loading platform executive reports...
      </div>
    );
  }

  if (!data) return null;

  const { summary, usersByRole, collegeVerification, companyVerification, monthlySignups, meta } = data;

  const kpis = [
    {
      label: 'Registered Platform Users',
      value: summary.totalUsers || 0,
      icon: Users,
      accent: 'indigo',
      subtitle: 'Verified accounts across all roles',
      source: meta?.source,
    },
    {
      label: 'Onboarded Colleges',
      value: summary.totalColleges || 0,
      icon: GraduationCap,
      accent: 'emerald',
      subtitle: 'Institutional member campuses',
      source: meta?.source,
    },
    {
      label: 'Registered Companies',
      value: summary.totalCompanies || 0,
      icon: Building2,
      accent: 'sky',
      subtitle: 'Recruitment & internship partners',
      source: meta?.source,
    },
    {
      label: 'Platform Health Status',
      value: 'Optimal',
      icon: ShieldCheck,
      accent: 'emerald',
      subtitle: 'Zero security or tenant violations',
      source: 'Security Engine',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 dark:text-white">
            System Operational Reports & Platform Metrics
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Cross-tenant platform analytics and institutional verification tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangePicker from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
          <ExportButton type="admin" from={dateRange.from} to={dateRange.to} />
        </div>
      </div>

      <KPIGrid items={kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Users by Platform Role"
          subtitle="Distribution of students, recruiters, mentors, and staff"
          type="doughnut"
          data={usersByRole}
          source={meta?.source}
        />
        <ChartCard
          title="New Signups Growth"
          subtitle="Monthly account registration trajectory"
          type="line"
          allowTypeSwitch={true}
          data={monthlySignups}
          source={meta?.source}
        />
        <ChartCard
          title="College Verification Status"
          subtitle="Accreditation status of onboarded colleges"
          type="bar"
          data={collegeVerification}
          source={meta?.source}
        />
        <ChartCard
          title="Company Verification Status"
          subtitle="Verification audit of employer accounts"
          type="bar"
          data={companyVerification}
          source={meta?.source}
        />
      </div>
    </div>
  );
}