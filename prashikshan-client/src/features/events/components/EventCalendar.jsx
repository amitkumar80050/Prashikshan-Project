import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Video,
  MapPin,
  Clock,
  X,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import Button from '../../../components/Button';
import RegistrationButton from './RegistrationButton';

const TYPE_COLORS = {
  webinar: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border-l-2 border-blue-500',
  workshop: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border-l-2 border-purple-500',
  hackathon: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-l-2 border-amber-500',
  event: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-l-2 border-emerald-500',
};

export default function EventCalendar({ events = [], onEventSelect }) {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentMonth(new Date());
  };

  // Build grid calendar days
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const days = [];

    // Blank cells before the 1st
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Days of current month
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(year, month, d));
    }

    return days;
  }, [year, month]);

  // Group events by YYYY-MM-DD
  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((evt) => {
      const d = new Date(evt.startDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      if (!map[key]) map[key] = [];
      map[key].push(evt);
    });
    return map;
  }, [events]);

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }, []);

  return (
    <div className="rounded-2xl border border-ink-100 bg-paper p-4 shadow-card dark:border-ink-800 dark:bg-ink-900 sm:p-6">
      {/* Calendar Header Controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
            <CalendarIcon size={20} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <p className="text-xs text-ink-500">
              Interactive timeline of workshops, webinars & hackathons
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleToday}>
            Today
          </Button>
          <div className="flex items-center rounded-lg border border-ink-100 dark:border-ink-800">
            <button
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-1.5 text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800 rounded-l-lg transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-1.5 text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800 rounded-r-lg transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 border-b border-ink-100 pb-2 text-center text-xs font-semibold uppercase tracking-wider text-ink-400 dark:border-ink-800">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 pt-2">
        {calendarDays.map((date, idx) => {
          if (!date) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-24 rounded-xl border border-transparent p-1.5 bg-ink-50/20 dark:bg-ink-900/20"
              />
            );
          }

          const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
            2,
            '0'
          )}-${String(date.getDate()).padStart(2, '0')}`;
          const dayEvents = eventsByDate[dateKey] || [];
          const isToday = dateKey === todayStr;

          return (
            <div
              key={dateKey}
              className={`min-h-24 sm:min-h-28 rounded-xl border p-1.5 transition-all ${
                isToday
                  ? 'border-accent-400 bg-accent-50/20 ring-2 ring-accent-400/30 dark:bg-accent-950/20'
                  : 'border-ink-100 bg-paper hover:border-ink-200 dark:border-ink-800/80 dark:bg-ink-900'
              }`}
            >
              {/* Date Number Badge */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full text-xs font-semibold ${
                    isToday
                      ? 'bg-accent-600 text-white'
                      : 'text-ink-700 dark:text-ink-300'
                  }`}
                >
                  {date.getDate()}
                </span>
                {dayEvents.length > 0 && (
                  <span className="text-[10px] font-bold text-ink-400">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              {/* Event Pills */}
              <div className="space-y-1">
                {dayEvents.slice(0, 2).map((evt) => (
                  <button
                    key={evt._id || evt.id}
                    onClick={() => {
                      setSelectedEvent(evt);
                      if (onEventSelect) onEventSelect(evt);
                    }}
                    className={`w-full text-left truncate rounded px-1.5 py-0.5 text-[11px] font-medium transition-transform hover:scale-[1.02] ${
                      TYPE_COLORS[evt.type] || TYPE_COLORS.event
                    }`}
                  >
                    <span className="font-semibold">
                      {new Date(evt.startDate || evt.start).toLocaleTimeString([], {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}{' '}
                    </span>
                    {evt.title}
                  </button>
                ))}

                {dayEvents.length > 2 && (
                  <button
                    onClick={() => setSelectedEvent(dayEvents[0])}
                    className="w-full text-center text-[10px] font-semibold text-accent-600 hover:underline dark:text-accent-400"
                  >
                    +{dayEvents.length - 2} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Event Preview Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-ink-100 bg-paper p-5 shadow-modal dark:border-ink-800 dark:bg-ink-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                  {selectedEvent.type}
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-ink-900 dark:text-white">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-xs text-ink-600 dark:text-ink-300">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-ink-400" />
                <span>
                  {new Date(selectedEvent.startDate || selectedEvent.start).toLocaleString()} -{' '}
                  {new Date(selectedEvent.endDate || selectedEvent.end).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {selectedEvent.mode === 'online' ? (
                  <Video size={14} className="text-blue-500" />
                ) : (
                  <MapPin size={14} className="text-rose-500" />
                )}
                <span>
                  Mode: <strong className="capitalize">{selectedEvent.mode || 'online'}</strong>
                  {selectedEvent.location && ` • ${selectedEvent.location}`}
                </span>
              </div>
            </div>

            {selectedEvent.description && (
              <p className="mt-3 line-clamp-3 text-xs text-ink-500 dark:text-ink-400">
                {selectedEvent.description}
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4 dark:border-ink-800">
              <RegistrationButton
                event={selectedEvent}
                isRegistered={selectedEvent.isRegistered}
                userRegistration={selectedEvent.userRegistration}
              />

              <Link
                to={`/events/${selectedEvent._id || selectedEvent.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                View Full Page <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
