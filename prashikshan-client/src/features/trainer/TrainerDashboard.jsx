import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, ClipboardCheck, TrendingUp, AlertCircle } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetInstructorDashboardQuery } from './trainerApi';

export default function TrainerDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useGetInstructorDashboardQuery();

  if (isLoading) return <p className="text-ink-500 dark:text-ink-400">Loading dashboard…</p>;
  
  if (isError) {
    return (
      <div className="rounded-card border border-red-100 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
        <div className="flex gap-2">
          <AlertCircle className="text-red-600 dark:text-red-400" size={20} />
          <p className="text-sm text-red-700 dark:text-red-300">
            {error?.data?.message || 'Failed to load dashboard data. Please try again.'}
          </p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const stats = data.data || data;
  const completionChart = {
    labels: stats.courseCompletionRates?.map((c) => c.courseId) || [],
    datasets: [{ label: 'Avg. completion %', data: stats.courseCompletionRates?.map((c) => c.avgPercentComplete) || [] }],
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900 dark:text-white">Trainer Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          label="Courses"
          value={stats.totalCourses || 0}
          icon={BookOpen}
          accent="ink"
          href="/trainer/courses"
        />
        <DashboardCard
          label="Batches"
          value={stats.totalBatches || 0}
          icon={Users}
          accent="teal"
          href="/trainer/batches"
        />
        <DashboardCard
          label="Students"
          value={stats.totalStudents || 0}
          icon={Users}
          accent="amber"
        />
        <DashboardCard
          label="Pending grading"
          value={stats.pendingAssignmentGrading || 0}
          icon={ClipboardCheck}
          accent="amber"
          onClick={() => navigate('/trainer/courses?filter=pending')}
        />
      </div>

      {stats.courseCompletionRates && stats.courseCompletionRates.length > 0 && (
        <div className="mt-6">
          <ChartCard title="Course completion rates" type="bar" data={completionChart} />
        </div>
      )}

      {(!stats.courseCompletionRates || stats.courseCompletionRates.length === 0) && (
        <div className="mt-6 flex items-center gap-2 rounded-card border border-ink-100 bg-ink-50 p-4 text-sm text-ink-500 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-400">
          <TrendingUp size={16} />
          No enrollment data yet — completion rates will appear once students start your courses.
        </div>
      )}

      <div className="mt-6 rounded-card border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-white">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/trainer/courses/new')}
            className="rounded-card border border-accent-200 bg-accent-50 px-4 py-2 text-sm font-medium text-accent-700 transition-all hover:bg-accent-100 dark:border-accent-800 dark:bg-accent-900 dark:text-accent-200"
          >
            + Create Course
          </button>
          <button
            onClick={() => navigate('/trainer/courses')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white"
          >
            View Courses
          </button>
          <button
            onClick={() => navigate('/trainer/batches')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white"
          >
            View Batches
          </button>
        </div>
      </div>
    </div>
  );
}