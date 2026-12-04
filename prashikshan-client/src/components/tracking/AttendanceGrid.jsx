const STATUS_STYLES = {
  present: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  absent: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  leave: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  holiday: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export default function AttendanceGrid({ records = [], summary = {} }) {
  const total = summary.totalDays || records.length || 0;
  const present = summary.presentDays ?? records.filter((r) => r.status === 'present').length;
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-[11px] text-ink-400">Attendance Rate</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">{summary.attendanceRate ?? pct}%</p>
        </div>
        <div className="rounded-xl border border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-[11px] text-ink-400">Present Days</p>
          <p className="mt-1 text-xl font-bold text-ink-900 dark:text-white">{present}</p>
        </div>
        <div className="rounded-xl border border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-[11px] text-ink-400">Absent / Leave</p>
          <p className="mt-1 text-xl font-bold text-amber-600">
            {(summary.absentDays || 0) + (summary.leaveDays || 0)}
          </p>
        </div>
        <div className="rounded-xl border border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-[11px] text-ink-400">Total Logged</p>
          <p className="mt-1 text-xl font-bold text-ink-900 dark:text-white">{total}</p>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-xs text-ink-400 dark:border-ink-800">
          No daily attendance records marked yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {records.map((rec, i) => {
            const st = (rec.status || 'present').toLowerCase();
            return (
              <div
                key={rec._id || i}
                className={`rounded-xl border p-2.5 text-center text-xs ${STATUS_STYLES[st] || STATUS_STYLES.present}`}
              >
                <p className="font-semibold">
                  {rec.date ? new Date(rec.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : `Day ${i + 1}`}
                </p>
                <p className="mt-0.5 capitalize text-[11px]">{st}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
