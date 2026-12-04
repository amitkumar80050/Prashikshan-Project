import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, ClipboardCheck, TrendingUp, AlertCircle, Sparkles } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetInstructorDashboardQuery, useTrainingAssistMutation } from './trainerApi';

export default function TrainerDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useGetInstructorDashboardQuery();
  const [assistTopic, setAssistTopic] = useState('');
  const [assistMode, setAssistMode] = useState('lesson_outline');
  const [assist, { data: assistResult, isLoading: assisting }] = useTrainingAssistMutation();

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
          onClick={() => navigate('/trainer/assignments')}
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

      {/* AI Teaching & Study Helper */}
      <div className="mt-6 rounded-2xl border border-primary-200/80 bg-gradient-to-br from-primary-50/60 via-white to-indigo-50/30 p-5 shadow-sm dark:border-primary-900/50 dark:from-primary-950/20 dark:via-ink-900 dark:to-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-primary-600" />
            <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">AI Teaching & Study Assistant</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={assistTopic}
              onChange={(e) => setAssistTopic(e.target.value)}
              placeholder="Topic (e.g. React Hooks, SQL Joins)"
              className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
            <select
              value={assistMode}
              onChange={(e) => setAssistMode(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="lesson_outline">Lesson Outline</option>
              <option value="practice_questions">Practice Questions</option>
              <option value="study_summary">Cohort Study Summary</option>
            </select>
            <button
              type="button"
              disabled={assisting || !assistTopic.trim()}
              onClick={() => assist({ mode: assistMode, topic: assistTopic })}
              className="rounded-xl bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {assisting ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
        {assistResult && (
          <div className="mt-4 space-y-2 rounded-xl bg-white/80 p-4 text-xs text-ink-700 dark:bg-ink-800/60 dark:text-ink-200">
            {assistResult.studySummary && <p className="font-medium">{assistResult.studySummary}</p>}
            {assistResult.lessonOutline?.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
            {assistResult.practiceQuestions?.map((q, i) => (
              <p key={i} className="font-semibold">Q{i + 1}: {q.question}</p>
            ))}
          </div>
        )}
      </div>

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
          <button
            onClick={() => navigate('/trainer/attendance')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white"
          >
            Take Attendance
          </button>
          <button
            onClick={() => navigate('/trainer/live-classes')}
            className="rounded-card border border-ink-100 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-900 transition-all hover:bg-ink-100 dark:border-ink-800 dark:bg-ink-800 dark:text-white"
          >
            Schedule Class
          </button>
        </div>
      </div>
    </div>
  );
}