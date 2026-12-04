import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatsCard({ label, value, subtitle, icon: Icon, trend, tone = 'primary' }) {
  const tones = {
    primary: 'bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300',
    teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
  };

  return (
    <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-ink-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone] || tones.primary}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      {trend !== undefined && trend !== null && (
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
          {trend >= 0 ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={13} /> +{trend}%
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
              <TrendingDown size={13} /> {trend}%
            </span>
          )}
          <span className="text-ink-400">vs last cycle</span>
        </div>
      )}
    </div>
  );
}
