import useAuth from '../../hooks/useAuth';
import { useGetPlacementReportQuery } from './collegeApi';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function PlacementReportPage() {
  const { user } = useAuth();
  const { data, isLoading } = useGetPlacementReportQuery(user?.college, { skip: !user?.college });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const report = data?.data || {};
  const byDept = report.studentsByDepartment || {};

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Placement Report</h1>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-2xl font-semibold">{report.totalStudents}</p>
          <p className="text-xs text-ink-400">Total students</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-2xl font-semibold">{report.resumeCompletionRate}%</p>
          <p className="text-xs text-ink-400">Resume completion rate</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-2xl font-semibold">{report.averageCgpa}</p>
          <p className="text-xs text-ink-400">Average CGPA</p>
        </div>
      </div>

      <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
        <h3 className="mb-3 text-sm font-semibold">Students by department</h3>
        <div className="space-y-2">
          {Object.entries(byDept).map(([dept, count]) => (
            <div key={dept} className="flex items-center justify-between text-sm">
              <span>{dept}</span>
              <span className="text-ink-400">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}