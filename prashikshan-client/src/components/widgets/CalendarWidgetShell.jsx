import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

/**
 * Enterprise Calendar widget shell.
 * Renders date grid with active highlights and event slots.
 */
export default function CalendarWidgetShell({
  title = 'Upcoming Schedule',
  events = [],
  onSelectDate,
  children,
  className = '',
}) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrev = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNext = () => setCurrentDate(new Date(year, month + 1, 1));

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  return (
    <div
      className={`rounded-xl border border-ink-200 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900 ${className}`}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
        <div className="flex items-center gap-2">
          <CalendarIcon size={16} className="text-primary-600 dark:text-primary-400" />
          <h3 className="font-semibold text-xs text-ink-900 dark:text-white">
            {monthNames[month]} {year}
          </h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
            aria-label="Previous month"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
            aria-label="Next month"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-ink-400 dark:text-ink-500">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {Array.from({ length: firstDay }).map((_, idx) => (
          <div key={`empty-${idx}`} className="py-1.5" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const isToday = isCurrentMonth && today.getDate() === day;

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDate?.(new Date(year, month, day))}
              className={`relative flex h-8 w-full items-center justify-center rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                isToday
                  ? 'bg-primary-600 font-bold text-white shadow-xs dark:bg-primary-500'
                  : 'text-ink-800 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {children && (
        <div className="mt-4 border-t border-ink-100 pt-3 dark:border-ink-800">
          {children}
        </div>
      )}
    </div>
  );
}