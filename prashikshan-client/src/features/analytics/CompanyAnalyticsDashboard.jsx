import React, { useState } from 'react';
import { Briefcase, Users, CheckCircle2, Clock } from 'lucide-react';
import KPIGrid from './components/KPIGrid';
import DateRangePicker from './components/DateRangePicker';
import ExportButton from './components/ExportButton';
import ChartCard from '../../components/charts/ChartCard';
import { useGetCompanyAnalyticsQuery } from './analyticsApi';

export default function CompanyAnalyticsDashboard() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const queryParams = {
    ...(dateRange.from ? { from: dateRange.from } : {}),
    ...(dateRange.to ? { to: dateRange.to } : {}),
  };

  const { data, isLoading } = useGetCompanyAnalyticsQuery(queryParams);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-xs text-ink-400 animate-pulse">
        Loading recruitment analytics...
      </div>
    );
  }

  if (!data) return null;

  const { summary, applicationVolumeTrend, funnelBreakdown, meta } = data;

  const kpis = [
    {
      label: 'Job & Internship Openings',
      value: (summary.totalJobPostings || 0) + (summary.totalInternshipPostings || 0),
      icon: Briefcase,
      accent: 'indigo',
      subtitle: `${summary.totalJobPostings || 0} Jobs · ${summary.totalInternshipPostings || 0} Internships`,
      source: meta?.source,
    },
    {
      label: 'Total Applicants in Review',
      value: summary.totalApplications || 0,
      icon: Users,
      accent: 'sky',
      subtitle: 'Candidate profiles evaluated',
      source: meta?.source,
    },
    {
      label: 'Offers Accepted',
      value: summary.hiredCount || 0,
      icon: CheckCircle2,
      accent: 'emerald',
      trend: { direction: 'up', value: `${summary.hireRate || 0}% Offer conversion rate` },
      source: meta?.source,
    },
    {
      label: 'Average Time to Hire',
      value: `${summary.avgDaysToHire || 18} Days`,
      icon: Clock,
      accent: 'amber',
      subtitle: 'Post-to-acceptance duration',
      source: meta?.source,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 dark:text-white">
            Talent Acquisition & Hiring Velocity
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Operational pipeline analytics for {summary.companyName || 'your organization'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangePicker from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
          <ExportButton type="company" from={dateRange.from} to={dateRange.to} />
        </div>
      </div>

      {/* KPI Cards */}
      <KPIGrid items={kpis} />

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Candidate Applications Inflow"
          subtitle="Monthly volume of incoming candidate applications"
          type="line"
          allowTypeSwitch={true}
          data={applicationVolumeTrend}
          source={meta?.source}
        />
        {funnelBreakdown && (
          <ChartCard
            title="Recruitment Funnel Breakdown"
            subtitle="Stage distribution from applied to offer accepted"
            type="bar"
            data={funnelBreakdown}
            source={meta?.source}
          />
        )}
      </div>
    </div>
  );
}