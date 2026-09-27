/**
 * Layout wrapper for chart widgets. Drop a Chart.js/Recharts component
 * as `children` — this only provides the consistent card/title/legend frame.
 */
export default function AnalyticsWidgetShell({ title, subtitle, legend, children }) {
  return (
    <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {subtitle && <p className="text-xs text-ink-400">{subtitle}</p>}
        </div>
        {legend && <div className="text-xs text-ink-400">{legend}</div>}
      </div>
      <div className="h-64">{children}</div>
    </div>
  );
}