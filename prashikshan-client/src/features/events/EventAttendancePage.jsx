import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Calendar, Video, MapPin, Loader2, AlertCircle } from 'lucide-react';
import AttendancePanel from './components/AttendancePanel';
import { useGetEventByIdQuery } from './eventsApi';

export default function EventAttendancePage() {
  const { id } = useParams();
  const { data, isLoading } = useGetEventByIdQuery(id);
  const event = data?.data;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl py-12 text-center text-ink-400">
        <Loader2 size={24} className="mx-auto animate-spin" />
        <p className="mt-2 text-xs">Loading event roster...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <AlertCircle size={40} className="mx-auto text-ink-300" />
        <h2 className="mt-3 font-display text-lg font-bold">Event not found</h2>
        <Link to="/events" className="mt-4 inline-block text-xs font-semibold text-accent-600">
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Link
          to={`/events/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-400"
        >
          <ChevronLeft size={16} /> Back to Event Details
        </Link>
      </div>

      {/* Header Info */}
      <div className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-6 shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
              {event.type}
            </span>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-ink-900 dark:text-white">
              Attendance Roster: {event.title}
            </h1>
            <p className="mt-1 text-xs text-ink-500">
              {new Date(event.startDate).toLocaleString()} • Mode: <strong className="capitalize">{event.mode}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Attendance Panel Component */}
      <AttendancePanel eventId={id} event={event} />
    </div>
  );
}
