import { Calendar, Clock } from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AvailabilityCalendar({
  availability = [],
  openSlots = [],
  selectedDate,
  onDateChange,
  onSelectSlot,
  timezone = 'Asia/Kolkata',
}) {
  return (
    <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-3 dark:border-ink-800">
        <div className="flex items-center gap-2">
          <Calendar size={18} className="text-primary-600" />
          <div>
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
              Conflict-Free Availability Slots
            </h3>
            <p className="text-[11px] text-ink-400">Timezone: {timezone}</p>
          </div>
        </div>
        {onDateChange && (
          <input
            type="date"
            value={selectedDate || ''}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => onDateChange(e.target.value)}
            className="rounded-xl border border-ink-200 bg-ink-50 px-3 py-1.5 text-xs font-semibold text-ink-900 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        )}
      </div>

      {/* Weekly Recurring Windows */}
      {availability.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Weekly Recurring Windows</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {availability.map((w, idx) => (
              <span
                key={`${w.dayOfWeek}-${idx}`}
                className="inline-flex items-center gap-1 rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-200"
              >
                <Clock size={12} /> {DAYS[w.dayOfWeek]} {w.startTime}–{w.endTime}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Open Bookable Slots for Selected Date */}
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
          Open Slots {selectedDate ? `for ${selectedDate}` : ''}
        </p>
        {openSlots.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-ink-200 p-4 text-center text-xs text-ink-400 dark:border-ink-800">
            No open slots available on this date (booked or outside availability windows).
          </p>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {openSlots.map((slot) => (
              <button
                key={slot.isoStart || slot.startTime}
                type="button"
                onClick={() => onSelectSlot?.(slot)}
                className="rounded-xl border border-primary-200 bg-primary-50/50 px-3 py-2 text-xs font-semibold text-primary-700 transition hover:bg-primary-600 hover:text-white dark:border-primary-900 dark:bg-primary-950/30 dark:text-primary-300"
              >
                {slot.startTime} ({slot.durationMinutes}m)
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
