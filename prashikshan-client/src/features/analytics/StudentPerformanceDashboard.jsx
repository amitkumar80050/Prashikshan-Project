import React, { useState } from 'react';
import { Award, GraduationCap, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';
import KPIGrid from './components/KPIGrid';
import DateRangePicker from './components/DateRangePicker';
import ExportButton from './components/ExportButton';
import ChartCard from '../../components/charts/ChartCard';
import { useGetStudentPerformanceQuery } from './analyticsApi';

export default function StudentPerformanceDashboard() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const queryParams = {
    ...(dateRange.from ? { from: dateRange.from } : {}),
    ...(dateRange.to ? { to: dateRange.to } : {}),
  };

  const { data, isLoading } = useGetStudentPerformanceQuery(queryParams);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-xs text-ink-400 animate-pulse">
        Loading student performance analytics...
      </div>
    );
  }

  if (!data) return null;

  const { summary, courseProgress, applicationOutcomes, meta } = data;

  const kpis = [
    {
      label: 'Academic CGPA',
      value: summary.cgpa || 0,
      icon: GraduationCap,
      accent: 'indigo',
      subtitle: `${summary.department || 'Computer Science'} · Year ${summary.year || 3}`,
      source: meta?.source,
    },
    {
      label: 'Courses Completed',
      value: summary.coursesCompleted || 0,
      unit: `/ ${summary.coursesEnrolled || 0} enrolled`,
      icon: BookOpen,
      accent: 'emerald',
      trend: { direction: 'up', value: `${summary.completionRate || 0}% completion rate` },
      source: meta?.source,
    },
    {
      label: 'Assessment Score',
      value: `${summary.avgAssessmentScore || 0}%`,
      icon: Award,
      accent: 'amber',
      subtitle: `${summary.assessmentsPassed || 0} passed evaluations`,
      source: meta?.source,
    },
    {
      label: 'Gamification Level',
      value: `Lvl ${summary.level || 1}`,
      unit: `${summary.xp || 0} XP`,
      icon: Sparkles,
      accent: 'violet',
      subtitle: `${summary.streak || 0} days active streak`,
      source: 'Gamification',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 dark:text-white">
            My Learning & Academic Performance
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Real-time tracking of course progress, quiz evaluations, and recruitment outcomes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangePicker from={dateRange.from} to={dateRange.to} onChange={setDateRange} />
          <ExportButton type="student" from={dateRange.from} to={dateRange.to} />
        </div>
      </div>

      {/* KPI Cards */}
      <KPIGrid items={kpis} />

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Course Completion Progress"
          subtitle="Completion percent across enrolled modules"
          type="bar"
          allowTypeSwitch={true}
          data={courseProgress}
          source={meta?.source}
        />
        <ChartCard
          title="Application Pipeline Outcomes"
          subtitle="Status breakdown of job and internship applications"
          type="doughnut"
          data={applicationOutcomes}
          source={meta?.source}
        />
      </div>
    </div>
  );
}