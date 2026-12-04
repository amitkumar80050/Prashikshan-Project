import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Video, BellRing } from 'lucide-react';
import { useGetStudentDashboardQuery } from './studentApi';
import { useListMyApplicationsQuery } from '../internships/internshipsApi';
import { useGetStudentLearningDashboardQuery } from '../learning/learningApi';
import Timeline from '../../components/student/Timeline';
import { SkeletonText } from '../../components/ui/Skeleton';

const EVENT_COLORS = {
  mentor: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  interview: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  assignment: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
};

export default function StudentCalendarPage() {
  const { data: dashboard = {}, isLoading } = useGetStudentDashboardQuery();
  const { data: appsRes } = useListMyApplicationsQuery();
  const { data: learning = {} } = useGetStudentLearningDashboardQuery();

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [filterType, setFilterType] = useState('all');

  const events = useMemo(() => {
    const list = [];

    (dashboard.upcomingMentorSessions || []).forEach((s) => {
      const mentorName = s.mentor
        ? `${s.mentor.firstName || ''} ${s.mentor.lastName || ''}`.trim()
        : 'Mentor';
      list.push({
        id: `mentor-${s._id}`,
        type: 'mentor',
        title: s.topic || 'Mentorship Session',
        subtitle: `With ${mentorName}`,
        dateObj: new Date(s.scheduledAt),
        actionUrl: s.meetingLink || undefined,
        actionLabel: 'Join Meeting',
        status: 'active',
      });
    });

    (appsRes?.data || []).forEach((app) => {
      if (app.interviewAt || app.status === 'interviewing') {
        const dt = app.interviewAt ? new Date(app.interviewAt) : new Date(app.updatedAt || app.createdAt);
        list.push({
          id: `app-${app._id}`,
          type: 'interview',
          title: `Interview: ${app.internship?.title || 'Opportunity'}`,
          subtitle: app.company?.name || app.internship?.company?.name || 'Organization',
          dateObj: dt,
          status: 'active',
        });
      }
    });

    (learning.upcomingAssignments || []).forEach((asg) => {
      if (asg.dueDate) {
        list.push({
          id: `asg-${asg._id}`,
          type: 'assignment',
          title: `Course Milestone: ${asg.title || 'Assignment'}`,
          subtitle: asg.courseTitle || 'Prashikshan Course',
          dateObj: new Date(asg.dueDate),
          status: 'pending',
        });
      }
    });

    return list
      .filter((ev) => !Number.isNaN(ev.dateObj.getTime()))
      .sort((a, b) => a.dateObj - b.dateObj);
  }, [dashboard, appsRes, learning]);

  const filteredEvents = useMemo(() => {
    if (filterType === 'all') return events;
    return events.filter((e) => e.type === filterType);
  }, [events, filterType]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstDayOffset; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [firstDayOffset, daysInMonth]);

  if (isLoading) return <SkeletonText lines={8} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-teal-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-teal-950/20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-600">
            Student Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Unified Schedule &amp; Calendar
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Track mentor sessions, interview slots, and course milestones in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Events' },
            { id: 'mentor', label: 'Mentor Sessions' },
            { id: 'interview', label: 'Interviews' },
            { id: 'assignment', label: 'Milestones' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filterType === f.id
                  ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                  : 'bg-white text-ink-600 border border-ink-200 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Monthly Calendar Grid */}
        <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink-900 dark:text-white">
              <CalendarDays size={18} className="text-primary-600" />
              {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                className="rounded-lg border border-ink-200 p-1.5 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                className="rounded-lg border border-ink-200 p-1.5 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase text-ink-400 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="min-h-[72px] rounded-xl bg-ink-50/40 dark:bg-ink-950/20" />;

              const dayEvents = filteredEvents.filter(
                (ev) =>
                  ev.dateObj.getFullYear() === year &&
                  ev.dateObj.getMonth() === month &&
                  ev.dateObj.getDate() === day
              );
              const isToday =
                new Date().getFullYear() === year &&
                new Date().getMonth() === month &&
                new Date().getDate() === day;

              return (
                <div
                  key={day}
                  className={`min-h-[72px] rounded-xl border p-1.5 text-xs transition ${
                    isToday
                      ? 'border-primary-500 bg-primary-50/40 dark:bg-primary-950/20'
                      : 'border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900'
                  }`}
                >
                  <div className={`font-semibold ${isToday ? 'text-primary-600' : 'text-ink-700 dark:text-ink-300'}`}>
                    {day}
                  </div>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        title={ev.title}
                        className={`truncate rounded px-1 py-0.5 text-[10px] font-medium ${EVENT_COLORS[ev.type] || EVENT_COLORS.mentor}`}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[10px] text-ink-400">+{dayEvents.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Upcoming Timeline */}
        <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-white">
            <BellRing size={16} className="text-amber-500" /> Upcoming Schedule
          </h2>
          <Timeline
            variant="compact"
            emptyMessage="No upcoming mentor sessions, interviews, or milestones."
            items={filteredEvents.slice(0, 8).map((ev) => ({
              id: ev.id,
              title: ev.title,
              subtitle: ev.subtitle,
              date: ev.dateObj.toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }),
              status: ev.status,
              actionUrl: ev.actionUrl,
              actionLabel: ev.actionLabel,
              meta: ev.type === 'mentor' ? 'Reminder active (24h / 1h prior)' : undefined,
            }))}
          />
          <div className="mt-4 rounded-xl bg-ink-50 p-3 text-xs text-ink-500 dark:bg-ink-950/60 dark:text-ink-400 flex items-center gap-2">
            <Video size={14} className="text-primary-600 shrink-0" />
            <span>Mentor session links become active 15 minutes before the scheduled slot.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
