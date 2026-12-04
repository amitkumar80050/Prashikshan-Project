import { Link } from 'react-router-dom';
import { BookOpen, Clock, CheckCircle } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import { useGetStudentLearningDashboardQuery } from './learningApi';

export default function LearningDashboard() {
  const { data, isLoading } = useGetStudentLearningDashboardQuery();

  if (isLoading) return <p className="text-ink-500">Loading your learning dashboard…</p>;
  if (!data) return null;

  const enrolledCourses = Array.isArray(data.enrolledCourses) ? data.enrolledCourses : [];
  const upcomingAssignments = Array.isArray(data.upcomingAssignments) ? data.upcomingAssignments : [];
  const inProgress = enrolledCourses.filter((c) => !c.completedAt);
  const completed = enrolledCourses.filter((c) => c.completedAt);

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">My Learning</h1>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardCard label="Enrolled courses" value={enrolledCourses.length} icon={BookOpen} accent="ink" />
        <DashboardCard label="In progress" value={inProgress.length} icon={Clock} accent="amber" />
        <DashboardCard label="Completed" value={completed.length} icon={CheckCircle} accent="teal" />
      </div>

      <h2 className="mb-3 font-display text-lg font-semibold text-ink-900">Continue learning</h2>
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {inProgress.map(({ course, percentComplete }) => (
          <Link
            key={course._id}
            to={`/learning/courses/${course._id}`}
            className="rounded-card border border-ink-100 bg-paper p-5 shadow-card hover:border-ink-300"
          >
            <h3 className="mb-2 font-display text-base font-semibold text-ink-900">{course.title}</h3>
            <div className="mb-1 h-2 w-full rounded-full bg-ink-50">
              <div className="h-2 rounded-full bg-amber-400" style={{ width: `${percentComplete}%` }} />
            </div>
            <p className="text-xs text-ink-500">{percentComplete}% complete</p>
          </Link>
        ))}
        {inProgress.length === 0 && <p className="text-ink-500">No courses in progress — browse the catalog below.</p>}
      </div>

      {upcomingAssignments.length > 0 && (
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-ink-900">Upcoming assignments</h2>
          <div className="space-y-2">
            {upcomingAssignments.map((a) => (
              <div key={a._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
                <div>
                  <p className="font-medium text-ink-900">{a.title}</p>
                  <p className="text-sm text-ink-500">Due {new Date(a.dueDate).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs ${a.isSubmitted ? 'text-teal-600' : 'text-amber-600'}`}>
                  {a.isSubmitted ? 'Submitted' : 'Not submitted'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
