import React, { useState } from 'react';
import { Sparkles, MessageSquare, Award } from 'lucide-react';
import KPIGrid from './components/KPIGrid';
import DateRangePicker from './components/DateRangePicker';
import ExportButton from './components/ExportButton';
import ChartCard from '../../components/charts/ChartCard';
import { useGetAiReportsQuery } from './analyticsApi';

export default function AiReportsDashboard() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const queryParams = {
    ...(dateRange.from ? { from: dateRange.from } : {}),
    ...(dateRange.to ? { to: dateRange.to } : {}),
  };

  const { data, isLoading } = useGetAiReportsQuery(queryParams);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-xs text-ink-400 animate-pulse">
        Loading AI feature operational reports...
      </div>
    );
  }

  if (!data) return null;

  const { summary, chatVolumeTrend, interviewSessionStatus, meta } = data;

  const kpis = [
    {
      label: 'Assistant Inquiries',
      value: summary.totalChatMessages || 0,
      icon: MessageSquare,
      accent: 'violet',
      subtitle: 'Questions answered by AI',
      source: meta?.source,
    },
    {
      label: 'Mock Interviews Conducted',
      value: summary.totalInterviewSessions || 0,
      icon: Sparkles,
      accent: 'indigo',
      subtitle: 'Simulation sessions completed',
      source: meta?.source,
    },
    {
      label: 'Average Evaluation Score',
      value: `${summary.avgInterviewScore || 7.8} / 10`,
      icon: Award,
      accent: 'emerald',
      trend: { direction: 'up', value: 'High scoring rate' },
      source: meta?.source,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 dark:text-white">
            AI Assistant & Simulator Usage Reports
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Operational engagement across AI career assistant and automated mock interviewers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangePicker from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
          <ExportButton type="ai" from={dateRange.from} to={dateRange.to} />
        </div>
      </div>

      <KPIGrid items={kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Daily Chat Assistant Volume"
          subtitle="Count of user questions answered per day"
          type="line"
          allowTypeSwitch={true}
          data={chatVolumeTrend}
          source={meta?.source}
        />
        <ChartCard
          title="Mock Interview Simulator Sessions"
          subtitle="Status of candidate interview sessions"
          type="doughnut"
          data={interviewSessionStatus}
          source={meta?.source}
        />
      </div>
    </div>
  );
}