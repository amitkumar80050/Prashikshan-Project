import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

/**
 * Visual metric and progress bar card used for profile completeness,
 * course completion percentages, and dashboard KPI summaries.
 */
export default function ProgressCard({
  title,
  current = 0,
  total = 100,
  subtitle,
  actionLink,
  actionLabel = 'Open',
  accent = 'teal',
}) {
  const safeTotal = total > 0 ? total : 100;
  const pct = Math.min(100, Math.max(0, Math.round((current / safeTotal) * 100)));

  const barGradient = {
    teal: 'from-teal-500 to-cyan-400',
    indigo: 'from-indigo-600 via-violet-500 to-teal-400',
    amber: 'from-amber-500 to-orange-400',
  }[accent] || 'from-teal-500 to-cyan-400';

  return (
    <div className="group rounded-2xl border border-ink-100 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-md dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-ink-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 truncate text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-semibold text-ink-800 dark:bg-ink-800 dark:text-ink-100">
          {pct}%
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-ink-400">
        <span>
          {current} / {safeTotal}
        </span>
        {actionLink && (
          <Link
            to={actionLink}
            className="inline-flex items-center gap-1 font-semibold text-primary-600 hover:underline dark:text-primary-400"
          >
            {actionLabel} <ArrowUpRight size={13} />
          </Link>
        )}
      </div>
    </div>
  );
}
