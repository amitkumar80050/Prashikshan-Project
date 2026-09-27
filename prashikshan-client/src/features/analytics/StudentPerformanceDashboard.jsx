import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetStudentPerformanceQuery } from './analyticsApi';

export default function StudentPerformanceDashboard() {
  const { data, isLoading } = useGetStudentPerformanceQuery();

  if (isLoading) return <p className="text-ink-500">Loading your performance data…</p>;
  if (!data) return null;

  const { summary, courseProgress, applicationOutcomes } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard label="Courses completed" value={summary.coursesCompleted} accent="teal" />
        <DashboardCard label="Assessments passed" value={summary.assessmentsPassed} accent="amber" />
        <DashboardCard label="Avg. assessment score" value={`${summary.avgAssessmentScore}%`} accent="ink" />
        <DashboardCard label="Job applications" value={summary.jobApplications} accent="ink" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Course completion %" type="bar" data={courseProgress} />
        <ChartCard title="Application outcomes" type="doughnut" data={applicationOutcomes} />
      </div>
    </div>
  );
}