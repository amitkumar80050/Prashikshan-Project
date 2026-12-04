import { useNavigate } from 'react-router-dom';

export default function DashboardCard({
  label,
  value,
  icon: Icon,
  accent = 'ink',
  onClick,
  href,
  loading = false,
  change,
  description,
  className = '',
}) {
  const navigate = useNavigate();

  const accentClasses = {
    ink: 'bg-primary-50 text-primary-600 dark:bg-primary-950/70 dark:text-primary-300 border border-primary-200 dark:border-primary-800',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200 dark:border-amber-800',
    teal: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-200 dark:border-purple-800',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200 dark:border-rose-800',
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (href) {
      navigate(href);
    }
  };

  const isClickable = Boolean(onClick || href);

  return (
    <div
      onClick={isClickable ? handleClick : undefined}
      className={`group relative rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-all duration-200
        dark:border-ink-800 dark:bg-ink-900
        ${
          isClickable
            ? 'cursor-pointer hover:shadow-card-hover hover:border-primary-300 dark:hover:border-primary-600 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
            : ''
        }
        ${className}`}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined
      }
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
          {label}
        </span>
        {Icon && (
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl p-2 transition-transform duration-200 ${
              accentClasses[accent] || accentClasses.ink
            } ${isClickable ? 'group-hover:scale-110' : ''}`}
          >
            <Icon size={18} />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {loading ? (
            <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-ink-100 dark:bg-ink-800" />
          ) : (
            value
          )}
        </p>
        {change && (
          <span
            className={`text-xs font-semibold ${
              change.isPositive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {change.value}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">{description}</p>
      )}
    </div>
  );
}
