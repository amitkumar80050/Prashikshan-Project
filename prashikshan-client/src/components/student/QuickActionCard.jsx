import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * High-visibility navigation and task trigger card enabling one-click access
 * to frequent student workflows (e.g., Upload Resume, Add Project, Update Skills).
 */
export default function QuickActionCard({
  label,
  description,
  targetRoute = '/student/profile',
  statusText,
  icon: Icon,
  accent = 'indigo',
}) {
  const accentStyles = {
    indigo: 'from-indigo-500/10 to-violet-500/10 text-indigo-600 dark:text-indigo-300',
    teal: 'from-teal-500/10 to-cyan-500/10 text-teal-600 dark:text-teal-300',
    amber: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-300',
    emerald: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-300',
  }[accent] || 'from-indigo-500/10 to-violet-500/10 text-indigo-600 dark:text-indigo-300';

  return (
    <Link
      to={targetRoute}
      className="group flex items-start justify-between gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900 dark:hover:border-primary-700"
    >
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accentStyles}`}>
            <Icon size={18} />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink-900 dark:text-white">{label}</span>
            {statusText && (
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                {statusText}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400 line-clamp-2">{description}</p>
          )}
        </div>
      </div>

      <ArrowRight
        size={16}
        className="mt-1 shrink-0 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-primary-600"
      />
    </Link>
  );
}
