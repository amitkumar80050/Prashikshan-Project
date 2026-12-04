import React, { useState } from 'react';
import { Briefcase, Users, FileText, Award } from 'lucide-react';
import KPIGrid from './components/KPIGrid';
import DateRangePicker from './components/DateRangePicker';
import ExportButton from './components/ExportButton';
import ChartCard from '../../components/charts/ChartCard';
import { useGetInternshipAnalyticsQuery } from './analyticsApi';

export default function InternshipAnalyticsDashboard() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const queryParams = {
    ...(dateRange.from ? { from: dateRange.from } : {}),
    ...(dateRange.to ? { to: dateRange.to } : {}),
  };

  const { data, isLoading } = useGetInternshipAnalyticsQuery(queryParams);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-xs text-ink-400 animate-pulse">
        Loading internship analytics...
      </div>
    );
  }

  if (!data) return null;

  const { summary, statusBreakdown, modeBreakdown, meta } = data;

  const kpis = [
    {
      label: 'Total Internship Postings',
      value: summary.totalInternships || 0,
      icon: Briefcase,
      accent: 'indigo',
      subtitle: 'Active internship catalog',
      source: meta?.source,
    },
    {
      label: 'Applications Submitted',
      value: summary.totalApplications || 0,
      icon: FileText,
      accent: 'sky',
      subtitle: 'Candidate submissions in review',
      source: meta?.source,
    },
    {
      label: 'Active Interns',
      value: summary.activeInterns || 0,
      icon: Users,
      accent: 'emerald',
      trend: { direction: 'up', value: `${summary.completionRate || 0}% completion rate` },
      source: meta?.source,
    },
    {
      label: 'PPO Opportunities',
      value: summary.ppoOpportunities || 0,
      icon: Award,
      accent: 'amber',
      subtitle: 'Pre-placement conversion paths',
      source: meta?.source,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 dark:text-white">
            Internship Engagement & Outcomes
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Real-time tracking of internship applications, work modes, and PPO conversions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangePicker from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
          <ExportButton type="internships" from={dateRange.from} to={dateRange.to} />
        </div>
      </div>

      <KPIGrid items={kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Applications by Status"
          subtitle="Pipeline distribution of candidate applications"
          type="doughnut"
          data={statusBreakdown}
          source={meta?.source}
        />
        <ChartCard
          title="Internships by Work Mode"
          subtitle="Distribution of remote, hybrid, and onsite listings"
          type="bar"
          allowTypeSwitch={true}
          data={modeBreakdown}
          source={meta?.source}
        />
      </div>
    </div>
  );
}