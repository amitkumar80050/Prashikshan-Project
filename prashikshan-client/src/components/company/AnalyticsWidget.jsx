export default function AnalyticsWidget({ analytics }) {
  const summary = analytics?.summary || {};
  const funnel = analytics?.funnel || {};
  const maxVal = Math.max(1, funnel.applied || 1);

  const stages = [
    { label: 'Applied', count: funnel.applied || 0, color: 'bg-primary-500' },
    { label: 'Shortlisted', count: funnel.shortlisted || 0, color: 'bg-indigo-500' },
    { label: 'Interviewing', count: funnel.interviewing || 0, color: 'bg-amber-500' },
    { label: 'Offered', count: funnel.offered || 0, color: 'bg-teal-500' },
    { label: 'Hired', count: funnel.hired || 0, color: 'bg-emerald-500' },
  ];

  return (
    <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 pb-3 dark:border-ink-800">
        <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">Hiring Funnel & Conversion</h3>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          Hire Rate: {summary.hireRate ?? 0}%
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {stages.map((st) => {
          const pct = Math.round((st.count / maxVal) * 100);
          return (
            <div key={st.label}>
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span className="text-ink-600 dark:text-ink-300">{st.label}</span>
                <span className="text-ink-900 dark:text-white">{st.count}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                <div className={`h-full rounded-full ${st.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
