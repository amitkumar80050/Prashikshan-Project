export default function CalendarWidgetShell({ title = 'Calendar', children }) {
  return (
    <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-400">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>
      {children}
    </div>
  );
}