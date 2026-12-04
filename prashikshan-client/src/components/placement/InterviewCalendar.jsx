import { AlertTriangle, Calendar, Clock, Video, MapPin } from 'lucide-react';

export default function InterviewCalendar({ interviews = [] }) {
  // Detect overlapping slots per student for visual conflict highlighting
  const clashIds = new Set();
  for (let i = 0; i < interviews.length; i++) {
    for (let j = i + 1; j < interviews.length; j++) {
      const a = interviews[i];
      const b = interviews[j];
      const aStudent = String(a.studentId?._id || a.studentId);
      const bStudent = String(b.studentId?._id || b.studentId);
      if (aStudent === bStudent) {
        const aStart = new Date(a.scheduledAt).getTime();
        const aEnd = aStart + (a.durationMinutes || 45) * 60000;
        const bStart = new Date(b.scheduledAt).getTime();
        const bEnd = bStart + (b.durationMinutes || 45) * 60000;
        if (aStart < bEnd && aEnd > bStart) {
          clashIds.add(a._id);
          clashIds.add(b._id);
        }
      }
    }
  }

  const grouped = interviews.reduce((acc, item) => {
    const dayKey = new Date(item.scheduledAt).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    if (!acc[dayKey]) acc[dayKey] = [];
    acc[dayKey].push(item);
    return acc;
  }, {});

  const days = Object.entries(grouped);

  if (days.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
        <Calendar size={28} className="mx-auto text-ink-300" />
        <p className="mt-3 text-sm font-medium text-ink-600 dark:text-ink-300">No interview slots scheduled yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {days.map(([day, slots]) => (
        <div key={day} className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="mb-4 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
            <h3 className="font-display text-sm font-bold text-ink-900 dark:text-white">{day}</h3>
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
              {slots.length} {slots.length === 1 ? 'slot' : 'slots'}
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {slots.map((slot) => {
              const hasClash = clashIds.has(slot._id);
              const studentName =
                slot.studentId?.user?.name ||
                `${slot.studentId?.user?.firstName || ''} ${slot.studentId?.user?.lastName || ''}`.trim() ||
                'Candidate';
              const timeStr = new Date(slot.scheduledAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={slot._id}
                  className={`rounded-xl border p-4 transition ${
                    hasClash
                      ? 'border-rose-300 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/20'
                      : 'border-ink-100 bg-ink-50/40 dark:border-ink-800 dark:bg-ink-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                        {slot.roundType?.replace(/_/g, ' ')}
                      </p>
                      <p className="mt-1 font-semibold text-ink-900 dark:text-white">{studentName}</p>
                    </div>
                    {hasClash && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        <AlertTriangle size={11} /> Clash
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {timeStr} ({slot.durationMinutes || 45}m)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {slot.mode === 'online' ? <Video size={12} /> : <MapPin size={12} />}
                      {slot.panelName || 'Panel A'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
