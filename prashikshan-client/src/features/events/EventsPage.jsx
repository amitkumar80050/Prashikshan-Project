import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  CalendarDays,
  Search,
  Filter,
  Plus,
  Video,
  Code2,
  Sparkles,
  Award,
  Layers,
  CalendarCheck,
  Clock,
  Compass,
} from 'lucide-react';
import Button from '../../components/Button';
import EventCard from './components/EventCard';
import EventCalendar from './components/EventCalendar';
import {
  useGetEventsQuery,
  useGetMyRegistrationsQuery,
  useGetMyEventsQuery,
  useGetCalendarEventsQuery,
} from './eventsApi';

const TYPE_TABS = [
  { id: 'all', label: 'All Formats', icon: Layers },
  { id: 'webinar', label: 'Webinars', icon: Video },
  { id: 'workshop', label: 'Workshops', icon: Code2 },
  { id: 'hackathon', label: 'Hackathons', icon: Sparkles },
  { id: 'event', label: 'Conferences & Summits', icon: Compass },
];

export default function EventsPage() {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('browse'); // 'browse', 'calendar', 'registrations', 'organized'
  const [selectedType, setSelectedType] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');
  const [timeframe, setTimeframe] = useState('upcoming');
  const [search, setSearch] = useState('');

  // Can user create events?
  const canCreate = useMemo(() => {
    if (!user) return false;
    return ['super_admin', 'college_admin', 'company_hr', 'recruiter', 'trainer', 'mentor'].includes(
      user.role
    );
  }, [user]);

  // Query events
  const { data: eventsData, isLoading: isLoadingEvents } = useGetEventsQuery(
    {
      type: selectedType !== 'all' ? selectedType : undefined,
      mode: selectedMode !== 'all' ? selectedMode : undefined,
      timeframe: timeframe !== 'all' ? timeframe : undefined,
      search: search.trim() || undefined,
    },
    { skip: activeTab !== 'browse' }
  );

  // Query my registrations
  const { data: myRegsData, isLoading: isLoadingRegs } = useGetMyRegistrationsQuery(undefined, {
    skip: activeTab !== 'registrations',
  });

  // Query my organized events
  const { data: myEventsData, isLoading: isLoadingMyEvents } = useGetMyEventsQuery(undefined, {
    skip: activeTab !== 'organized',
  });

  // Query calendar events
  const { data: calendarData } = useGetCalendarEventsQuery(undefined, {
    skip: activeTab !== 'calendar',
  });

  const events = eventsData?.data || [];
  const myRegistrations = myRegsData?.data || [];
  const myOrganized = myEventsData?.data || [];
  const calendarEvents = calendarData?.data || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-gradient-to-r from-accent-600 via-violet-600 to-indigo-700 p-6 text-white shadow-card sm:p-8 dark:border-ink-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
            <Sparkles size={14} className="text-amber-300" /> Learn, Network & Build
          </div>
          <h1 className="mt-3 font-display text-2xl font-black tracking-tight sm:text-3xl md:text-4xl">
            Events, Webinars & Hackathons
          </h1>
          <p className="mt-2 text-sm text-white/90 sm:text-base">
            Participate in expert-led technical workshops, live corporate webinars, and national hackathons with verifiable certificates.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {canCreate && (
              <Link to="/events/create">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white text-accent-700 hover:bg-white/90 border-transparent font-semibold shadow-sm"
                >
                  <Plus size={16} className="mr-1 inline" /> Host an Event
                </Button>
              </Link>
            )}

            <button
              onClick={() => setActiveTab('calendar')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <CalendarDays size={15} /> View Schedule
            </button>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 right-40 h-60 w-60 rounded-full bg-indigo-500/20 blur-2xl" />
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-3 dark:border-ink-800">
        <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-ink-100 bg-paper p-1.5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <button
            onClick={() => setActiveTab('browse')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === 'browse'
                ? 'bg-accent-600 text-white shadow-sm'
                : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
            }`}
          >
            <Layers size={15} /> Explore Events
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === 'calendar'
                ? 'bg-accent-600 text-white shadow-sm'
                : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
            }`}
          >
            <CalendarDays size={15} /> Calendar View
          </button>

          {user && (
            <button
              onClick={() => setActiveTab('registrations')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                activeTab === 'registrations'
                  ? 'bg-accent-600 text-white shadow-sm'
                  : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
              }`}
            >
              <CalendarCheck size={15} /> My Registrations ({myRegistrations.length})
            </button>
          )}

          {canCreate && (
            <button
              onClick={() => setActiveTab('organized')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                activeTab === 'organized'
                  ? 'bg-accent-600 text-white shadow-sm'
                  : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
              }`}
            >
              <Award size={15} /> Organized by Me ({myOrganized.length})
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: BROWSE EVENTS */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          {/* Format Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {TYPE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = selectedType === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedType(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isSelected
                      ? 'border-accent-600 bg-accent-50 text-accent-700 shadow-sm dark:border-accent-400 dark:bg-accent-950/40 dark:text-accent-300'
                      : 'border-ink-100 bg-paper text-ink-600 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-400'
                  }`}
                >
                  <Icon size={14} /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-paper p-3 shadow-card dark:border-ink-800 dark:bg-ink-900">
            {/* Search Input */}
            <div className="relative min-w-[240px] flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="text"
                placeholder="Search events by title, topics, speakers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-ink-100 bg-paper py-2 pl-9 pr-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
              />
            </div>

            {/* Mode Filter */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-400">Mode:</span>
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value)}
                className="rounded-xl border border-ink-100 bg-paper px-3 py-1.5 text-xs font-medium outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
              >
                <option value="all">All Modes</option>
                <option value="online">Online Virtual</option>
                <option value="offline">In-Person</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            {/* Timeframe Filter */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-400">Status:</span>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="rounded-xl border border-ink-100 bg-paper px-3 py-1.5 text-xs font-medium outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
              >
                <option value="upcoming">Upcoming & Live</option>
                <option value="live">Live Now</option>
                <option value="past">Past Events</option>
                <option value="all">All Timelines</option>
              </select>
            </div>
          </div>

          {/* Events Grid */}
          {isLoadingEvents ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl border border-ink-100 bg-ink-50/50 dark:border-ink-800 dark:bg-ink-900/50"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
              <CalendarDays size={40} className="mx-auto text-ink-300 dark:text-ink-600" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No events found
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Try adjusting your search query, format filters, or date range.
              </p>
              {canCreate && (
                <Link to="/events/create" className="mt-4 inline-block">
                  <Button variant="accent" size="sm">
                    Create the First Event
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((evt) => (
                <EventCard key={evt._id} event={evt} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE CALENDAR */}
      {activeTab === 'calendar' && (
        <EventCalendar events={calendarEvents} />
      )}

      {/* TAB 3: MY REGISTRATIONS */}
      {activeTab === 'registrations' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-ink-100 bg-paper p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
            <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
              My Registered Sessions
            </h2>
            <p className="text-xs text-ink-500">
              Keep track of webinars, workshops, and hackathons you have signed up for.
            </p>
          </div>

          {isLoadingRegs ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl bg-ink-50 dark:bg-ink-900" />
              ))}
            </div>
          ) : myRegistrations.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
              <CalendarCheck size={40} className="mx-auto text-ink-300 dark:text-ink-600" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No active registrations
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Explore upcoming webinars and workshops to build industry skills.
              </p>
              <button
                onClick={() => setActiveTab('browse')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-600 hover:underline"
              >
                Browse Events
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {myRegistrations.map((reg) => (
                <EventCard
                  key={reg._id}
                  event={{
                    ...reg.event,
                    isRegistered: true,
                    userRegistration: reg,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ORGANIZED BY ME */}
      {activeTab === 'organized' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-paper p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
            <div>
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
                My Organized Events
              </h2>
              <p className="text-xs text-ink-500">
                Manage attendees, track attendance, and issue certificates for sessions you created.
              </p>
            </div>
            <Link to="/events/create">
              <Button variant="accent" size="sm">
                <Plus size={14} className="mr-1 inline" /> Host New Event
              </Button>
            </Link>
          </div>

          {isLoadingMyEvents ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl bg-ink-50 dark:bg-ink-900" />
              ))}
            </div>
          ) : myOrganized.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
              <Award size={40} className="mx-auto text-ink-300 dark:text-ink-600" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                You haven't hosted any events yet
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Create a webinar or workshop to share your knowledge with students and peers.
              </p>
              <Link to="/events/create" className="mt-4 inline-block">
                <Button variant="accent" size="sm">
                  Create an Event
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {myOrganized.map((evt) => (
                <div key={evt._id} className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-paper p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
                  <div>
                    <div className="flex items-center justify-between text-xs text-ink-400">
                      <span className="font-semibold uppercase tracking-wider text-accent-600">
                        {evt.type}
                      </span>
                      <span className="capitalize">{evt.status}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-base font-bold text-ink-900 dark:text-white">
                      <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-xs text-ink-500">
                      <Clock size={13} />
                      <span>{new Date(evt.startDate).toLocaleString()}</span>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-xl bg-ink-50 p-2.5 text-xs text-ink-600 dark:bg-ink-800/50 dark:text-ink-300">
                      <span>Registered: <strong>{evt.registeredCount}</strong></span>
                      <span>Attended: <strong>{evt.attendedCount}</strong></span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
                    <Link
                      to={`/events/${evt._id}/attendance`}
                      className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
                    >
                      Manage Attendance →
                    </Link>

                    <Link
                      to={`/events/${evt._id}/edit`}
                      className="text-xs text-ink-400 hover:text-ink-700"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
