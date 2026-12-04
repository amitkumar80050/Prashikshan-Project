import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Calendar({
  availability = [],
  onSelectSlot,
  selectedSlot,
  disabledSlots = [],
}) {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  // Generate next 14 days starting from today
  const availableDays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];
    // Show 7 days at a time based on currentWeekOffset
    const startDayIndex = currentWeekOffset * 7;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + startDayIndex + i);
      const dayOfWeek = d.getDay();
      const hasAvailability = availability.length === 0 || availability.some((slot) => slot.dayOfWeek === dayOfWeek);

      days.push({
        date: d,
        dateString: d.toISOString().slice(0, 10),
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: d.getDate(),
        monthName: d.toLocaleDateString('en-US', { month: 'short' }),
        dayOfWeek,
        isAvailable: hasAvailability,
      });
    }
    return days;
  }, [availability, currentWeekOffset]);

  const [activeDate, setActiveDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });

  // Generate available time slots for the currently active day
  const timeSlotsForActiveDate = useMemo(() => {
    if (!activeDate) return [];

    const dateObj = new Date(activeDate + 'T00:00:00');
    const dayOfWeek = dateObj.getDay();

    // If mentor has specific availability slots, generate intervals between start and end
    const mentorSlots = availability.filter((s) => s.dayOfWeek === dayOfWeek);

    const slots = [];
    if (mentorSlots.length === 0 && availability.length > 0) {
      // Mentor not available on this day
      return [];
    }

    const windows = mentorSlots.length > 0 ? mentorSlots : [{ startTime: '10:00', endTime: '18:00' }];

    windows.forEach((win) => {
      const [startH, startM] = (win.startTime || '10:00').split(':').map(Number);
      const [endH, endM] = (win.endTime || '18:00').split(':').map(Number);

      let currentMinute = startH * 60 + startM;
      const endMinute = endH * 60 + endM;

      while (currentMinute + 30 <= endMinute) {
        const h = Math.floor(currentMinute / 60);
        const m = currentMinute % 60;
        const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

        // Check if slot is in the past
        const slotDateTime = new Date(`${activeDate}T${timeStr}:00`);
        const isPast = slotDateTime <= new Date();

        // Check if slot is in disabledSlots (already booked)
        const isBooked = disabledSlots.some((s) => {
          const bookedTime = new Date(s.scheduledAt || s).getTime();
          return Math.abs(bookedTime - slotDateTime.getTime()) < 30 * 60000;
        });

        slots.push({
          time: timeStr,
          label: slotDateTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          slotDateTime,
          isAvailable: !isPast && !isBooked,
          isBooked,
        });

        currentMinute += 45; // 45-min interval slot
      }
    });

    return slots;
  }, [activeDate, availability, disabledSlots]);

  return (
    <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-sm">
      {/* Week Navigator */}
      <div className="flex items-center justify-between pb-4 border-b border-ink-50">
        <div>
          <h4 className="font-display text-sm font-semibold text-ink-900">Select Date & Time</h4>
          <p className="text-xs text-ink-500">Pick an open slot that fits your schedule</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentWeekOffset === 0}
            onClick={() => setCurrentWeekOffset((prev) => Math.max(0, prev - 1))}
            className="grid h-8 w-8 place-items-center rounded-lg border border-ink-100 text-ink-600 hover:bg-ink-50 disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            disabled={currentWeekOffset >= 3}
            onClick={() => setCurrentWeekOffset((prev) => prev + 1)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-ink-100 text-ink-600 hover:bg-ink-50 disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Day Selector Ribbon */}
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {availableDays.map((d) => {
          const isSelected = activeDate === d.dateString;
          return (
            <button
              key={d.dateString}
              type="button"
              disabled={!d.isAvailable}
              onClick={() => setActiveDate(d.dateString)}
              className={`flex flex-col items-center rounded-xl p-2.5 transition text-center ${
                isSelected
                  ? 'bg-violet-600 text-white shadow-md'
                  : d.isAvailable
                  ? 'bg-white border border-ink-100 text-ink-800 hover:border-violet-300 hover:bg-violet-50/50'
                  : 'bg-ink-50/50 text-ink-300 cursor-not-allowed border border-transparent'
              }`}
            >
              <span className="text-[10px] uppercase font-semibold tracking-wider">
                {d.dayName}
              </span>
              <span className={`text-base font-bold my-0.5 ${isSelected ? 'text-white' : 'text-ink-900'}`}>
                {d.dayNumber}
              </span>
              <span className="text-[10px] opacity-80">{d.monthName}</span>
            </button>
          );
        })}
      </div>

      {/* Time Slots Grid */}
      <div className="mt-5 pt-4 border-t border-ink-50">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-ink-700 flex items-center gap-1.5">
            <Clock size={14} className="text-violet-600" />
            Available times for {new Date(activeDate + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}:
          </p>
          <span className="text-[11px] text-ink-400">Duration: 30–45 mins</span>
        </div>

        {timeSlotsForActiveDate.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-100 bg-ink-50/40 p-6 text-center text-xs text-ink-500">
            <AlertCircle size={20} className="mx-auto mb-1 text-ink-400" />
            Mentor has no available open slots on this day. Please select another date.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {timeSlotsForActiveDate.map((slot) => {
              const isSelected =
                selectedSlot?.date === activeDate && selectedSlot?.time === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.isAvailable}
                  onClick={() =>
                    onSelectSlot?.({
                      date: activeDate,
                      time: slot.time,
                      dateTime: slot.slotDateTime,
                      durationMinutes: 45,
                    })
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-violet-700 text-white shadow-sm ring-2 ring-violet-300'
                      : slot.isAvailable
                      ? 'bg-white border border-ink-100 text-ink-800 hover:border-violet-400 hover:bg-violet-50'
                      : 'bg-ink-50 text-ink-300 border border-transparent cursor-not-allowed line-through'
                  }`}
                >
                  {isSelected && <CheckCircle2 size={13} className="text-white" />}
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
