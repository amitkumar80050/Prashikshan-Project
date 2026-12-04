import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * Enterprise layout wrapper for analytics widgets and cards.
 * Consumer drops a Chart component or table as `children`.
 */
export default function AnalyticsWidgetShell({
  title,
  subtitle,
  metric,
  change, // e.g. { value: '+14.2%', isPositive: true }
  period = 'Last 30 days',
  legend = [],
  children,
  className = '',
  height = 'h-64',
}) {
  return (
    <div
      className={`rounded-xl border border-ink-200 bg-white p-5 shadow-card dark:border-ink-800 dark:bg-ink-900 ${className}`}
    >
      {/* Top Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-sm text-ink-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>
          )}
        </div>

        {period && (
          <span className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-[11px] font-medium text-ink-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300">
            {period}
          </span>
        )}
      </div>

      {/* Metric Callout */}
      {metric !== undefined && (
        <div className="mb-4 flex items-baseline gap-3">
          <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
            {metric}
          </span>
          {change && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                change.isPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : change.isPositive === false
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-ink-400'
              }`}
            >
              {change.isPositive ? (
                <TrendingUp size={14} />
              ) : change.isPositive === false ? (
                <TrendingDown size={14} />
              ) : (
                <Minus size={14} />
              )}
              {change.value}
            </span>
          )}
        </div>
      )}

      {/* Legend Chips */}
      {legend && legend.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-ink-600 dark:text-ink-300">
          {legend.map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Chart Viewport */}
      <div className={`${height} w-full`}>{children}</div>
    </div>
  );
}