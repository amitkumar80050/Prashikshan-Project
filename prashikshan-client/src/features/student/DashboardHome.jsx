import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  GraduationCap,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  UserRound,
} from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import QuickActionCard from '../../components/student/QuickActionCard';
import ProgressCard from '../../components/student/ProgressCard';
import Timeline from '../../components/student/Timeline';
import useAuth from '../../hooks/useAuth';
import { useListMyApplicationsQuery } from '../internships/internshipsApi';
import { useGetMyJobApplicationsQuery } from '../jobs/jobApi';
import { useListNotificationsQuery } from '../notifications/notificationsApi';
import { useGetStudentLearningDashboardQuery } from '../learning/learningApi';
import { useGetStudentDashboardQuery } from './studentApi';

function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-ink-100 bg-white/90 p-5 shadow-card backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-ink-800 dark:bg-ink-900/90 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink-900 dark:text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function QuickAction({ to, label, accent = 'accent', icon: Icon }) {
  const accentClasses = {
    accent: 'from-amber-500/10 to-orange-500/15 text-amber-700 dark:text-amber-200',
    teal: 'from-teal-500/10 to-cyan-500/15 text-teal-700 dark:text-teal-200',
    violet: 'from-violet-500/10 to-indigo-500/15 text-violet-700 dark:text-violet-200',
  };

  return (
    <Link
      to={to}
      className={`group flex items-center justify-between rounded-card border border-ink-100 bg-gradient-to-r ${accentClasses[accent]} px-4 py-3 text-sm font-medium text-ink-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-card dark:border-ink-800 dark:text-ink-100`}
    >
      <span className="flex items-center gap-2">
        {Icon && <Icon size={16} />}
        {label}
      </span>
      <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const { data: stats = {}, isLoading, isError } = useGetStudentDashboardQuery();
  const { data: internshipsResponse } = useListMyApplicationsQuery();
  const { data: jobsResponse } = useGetMyJobApplicationsQuery();
  const { data: learning = {}, isLoading: learningLoading } = useGetStudentLearningDashboardQuery();
  const { data: notificationResponse, isLoading: notificationsLoading } = useListNotificationsQuery({ limit: 5 });

  if (isLoading) return <div className="rounded-2xl border border-ink-100 bg-paper p-6 text-ink-500 dark:border-ink-800 dark:bg-ink-900">Loading your career workspace…</div>;
  if (isError) return <p role="alert" className="text-sm text-red-600">Could not load your dashboard. Refresh the page to retry.</p>;

  const internshipApplications = internshipsResponse?.data || [];
  const jobApplications = jobsResponse?.data || [];
  const notifications = notificationResponse?.data || [];
  const activeStatuses = ['applied', 'shortlisted', 'interviewing', 'under_review', 'interview_scheduled'];
  const courseProgress = stats.courseProgress || [];
  const upcomingSessions = stats.upcomingMentorSessions || [];
  const courses = learning.enrolledCourses || [];
  const assignments = learning.upcomingAssignments || [];
  const highlightedCourses = (courseProgress.length ? courseProgress : courses).slice(0, 4);
  const momentumBars = [46, 58, 64, 76, 82, 88];

  const quickActions = [
    {
      label: 'Skill Inventory',
      description: 'Search, tag, and rate technical & soft skills.',
      targetRoute: '/student/skills',
      statusText: `${stats.skillsCount || 0} skills`,
      accent: 'indigo',
      icon: Sparkles,
    },
    {
      label: 'Projects Showcase',
      description: 'Document builds with tech stacks & demo links.',
      targetRoute: '/student/projects',
      statusText: `${stats.projectsCount || 0} projects`,
      accent: 'teal',
      icon: Briefcase,
    },
    {
      label: 'Experience Log',
      description: 'Manage internships, part-time & volunteer roles.',
      targetRoute: '/student/experience',
      statusText: `${stats.experienceCount || 0} roles`,
      accent: 'amber',
      icon: GraduationCap,
    },
    {
      label: 'Unified Calendar',
      description: 'View mentor sessions, interviews & milestones.',
      targetRoute: '/student/calendar',
      statusText: `${upcomingSessions.length} upcoming`,
      accent: 'emerald',
      icon: CalendarDays,
    },
  ];

  return (
    <div className="dashboard-shell relative overflow-hidden rounded-[28px] p-1">
      <div className="dashboard-aurora absolute inset-0 -z-10" aria-hidden="true" />
      <div className="relative space-y-6">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-teal-900 px-6 py-7 text-white shadow-xl sm:px-8 sm:py-9">
          <div aria-hidden="true" className="soft-float absolute -right-12 -top-20 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />
          <div aria-hidden="true" className="soft-float absolute bottom-0 right-1/3 h-32 w-32 rounded-full bg-indigo-400/20 blur-3xl" style={{ animationDelay: '1.5s' }} />
          <div aria-hidden="true" className="dashboard-grid absolute inset-0 opacity-20" />

          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-teal-100">
                <Sparkles size={13} /> Your career workspace
              </div>
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">
                Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-slate-200">
                Keep your learning on track and turn your next opportunity into momentum.
              </p>
            </div>

            <Link
              to="/student/profile"
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
            >
              <UserRound size={16} /> Complete profile <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardCard label="Profile complete" value={`${stats.profileCompletion || 0}%`} icon={UserRound} accent="ink" href="/student/profile" />
          <DashboardCard label="Applications" value={stats.applicationsCount || 0} icon={Briefcase} accent="amber" href="/student/applications" />
          <DashboardCard label="Courses in progress" value={stats.coursesInProgress || 0} icon={GraduationCap} accent="ink" href="/learning" />
          <DashboardCard label="Certificates earned" value={stats.certificatesEarned || 0} icon={Award} accent="teal" href="/learning/certificates" />
        </div>

        {stats.careerGoal?.targetRole ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-accent-100 bg-accent-50 p-4 dark:border-accent-900 dark:bg-accent-900/20">
            <div className="flex items-center gap-3">
              <Target size={20} className="text-accent-600" />
              <div>
                <p className="text-xs text-ink-500">Career goal</p>
                <p className="font-semibold text-ink-900 dark:text-white">
                  {stats.careerGoal.targetRole}
                  {stats.careerGoal.industry ? ` · ${stats.careerGoal.industry}` : ''}
                </p>
              </div>
            </div>
            <Link to="/student/profile" className="text-xs font-medium text-accent-700 hover:underline">Update goal</Link>
          </div>
        ) : (
          <Link to="/student/profile" className="flex items-center justify-between rounded-card border border-dashed border-ink-200 bg-white/80 p-4 text-sm hover:border-accent-400 dark:border-ink-700 dark:bg-ink-900/50">
            <span className="text-ink-600 dark:text-ink-300">Set a career goal to make your workspace more useful.</span>
            <span className="font-medium text-accent-600">Add goal →</span>
          </Link>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <Panel title="Learning progress" action={<Link to="/learning" className="text-xs font-medium text-accent-600 hover:underline">Open learning</Link>}>
            {learningLoading ? (
              <p className="text-sm text-ink-400">Loading your courses…</p>
            ) : highlightedCourses.length === 0 ? (
              <div>
                <p className="text-sm text-ink-500">You have no active courses yet.</p>
                <Link to="/learning/catalog" className="mt-2 inline-block text-xs font-medium text-accent-600 hover:underline">Explore courses</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {highlightedCourses.map((item, index) => {
                  const course = item.course || item.courseId;
                  const percent = item.percentComplete || 0;
                  return (
                    <ProgressCard
                      key={course?._id || index}
                      title={course?.title || 'Course'}
                      current={percent}
                      total={100}
                      subtitle={course?.category || 'Enrolled course'}
                      actionLink="/learning"
                      actionLabel="Resume"
                    />
                  );
                })}
              </div>
            )}
            {assignments.length > 0 && (
              <p className="mt-4 border-t border-ink-100 pt-3 text-xs text-amber-700 dark:border-ink-800 dark:text-amber-300">
                {assignments.length} upcoming assignment{assignments.length === 1 ? '' : 's'} to review.
              </p>
            )}
          </Panel>

          <Panel title="Momentum" action={<TrendingUp size={16} className="text-accent-600" />}>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-ink-400">This month</p>
                <p className="mt-1 text-3xl font-semibold text-ink-900 dark:text-white">82%</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
                <CheckCircle2 size={12} /> +12%
              </span>
            </div>
            <div className="flex h-28 items-end gap-2">
              {momentumBars.map((height, index) => (
                <div key={index} className="flex-1 rounded-t-xl bg-gradient-to-t from-indigo-600 to-cyan-400/90" style={{ height: `${height}%`, opacity: 0.55 + index * 0.06 }} />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-ink-500">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
            </div>
          </Panel>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="Applications" action={<Link to="/student/applications" className="text-xs font-medium text-accent-600 hover:underline">View all</Link>}>
            {internshipApplications.length + jobApplications.length === 0 ? (
              <div>
                <p className="text-sm text-ink-500">No applications yet. Find an opportunity that fits your goals.</p>
                <div className="mt-3 flex flex-wrap gap-4">
                  <Link to="/internships" className="text-xs font-medium text-accent-600 hover:underline">Browse internships</Link>
                  <Link to="/jobs" className="text-xs font-medium text-accent-600 hover:underline">Browse jobs</Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {[...internshipApplications.slice(0, 2).map((application) => ({ ...application, label: application.internship?.title || 'Internship' })), ...jobApplications.slice(0, 2).map((application) => ({ ...application, label: application.jobId?.title || 'Job' }))].slice(0, 4).map((application) => (
                  <div key={application._id} className="flex items-center justify-between gap-3 rounded-card border border-ink-100 bg-ink-50/70 px-3 py-2.5 transition hover:border-accent-200 dark:border-ink-800 dark:bg-ink-950/60">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{application.label}</p>
                      <p className="text-xs text-ink-400">{application.createdAt ? new Date(application.createdAt).toLocaleDateString() : 'Application'}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] capitalize ${activeStatuses.includes(application.status) ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-ink-100 text-ink-500 dark:bg-ink-800'}`}>
                      {application.status?.replaceAll('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Upcoming mentor sessions" action={<Link to="/student/calendar" className="inline-flex items-center gap-1 text-xs font-medium text-accent-600 hover:underline"><CalendarDays size={13} /> Calendar</Link>}>
            <Timeline
              variant="compact"
              emptyMessage="No upcoming mentor sessions."
              items={upcomingSessions.map((session) => ({
                id: session._id,
                title: session.agenda || session.topic || 'Mentor session',
                subtitle: session.mentor ? `${session.mentor.firstName} ${session.mentor.lastName}` : 'Assigned Mentor',
                date: new Date(session.scheduledAt).toLocaleString(),
                meta: `${session.durationMinutes || 30} min`,
                actionUrl: session.meetingLink || undefined,
                actionLabel: 'Join session',
                status: 'active',
              }))}
            />
          </Panel>
        </div>

        <Panel title="Recent notifications" action={<Bell size={16} className="text-ink-400" />}>
          {notificationsLoading ? (
            <p className="text-sm text-ink-400">Loading notifications…</p>
          ) : notifications.length === 0 ? (
            <p className="text-sm text-ink-400">You&apos;re all caught up.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div key={notification._id} className="border-b border-ink-100 pb-2 last:border-0 dark:border-ink-800">
                  <p className="text-sm font-medium text-ink-900 dark:text-white">{notification.title}</p>
                  {notification.body && <p className="mt-0.5 text-xs text-ink-500">{notification.body}</p>}
                  <p className="mt-1 text-[11px] text-ink-400">{new Date(notification.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <QuickActionCard key={action.targetRoute} {...action} />
          ))}
        </div>

        <div className="rounded-2xl border border-ink-100 bg-gradient-to-r from-amber-50 via-white to-teal-50 p-4 dark:border-ink-800 dark:from-amber-950/30 dark:via-ink-900 dark:to-teal-950/30">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-100 p-2 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
                <Star size={16} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Focus for today</p>
                <p className="text-base font-semibold text-ink-900 dark:text-white">Complete one portfolio update and reply to your mentor.</p>
              </div>
            </div>
            <Link to="/student/profile" className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900">
              Update portfolio <Download size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

