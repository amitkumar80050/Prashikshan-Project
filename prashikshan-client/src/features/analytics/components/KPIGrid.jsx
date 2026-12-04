import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Info,
  Award,
  Users,
  Briefcase,
  GraduationCap,
  Building2,
  DollarSign,
  Activity,
  CheckCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

const ACCENT_STYLES = {
  emerald: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/20',
  },
  indigo: {
    bg: 'bg-indigo-500/10 dark:bg-indigo-500/20',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-500/20',
  },
  violet: {
    bg: 'bg-violet-500/10 dark:bg-violet-500/20',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-500/20',
  },
  amber: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/20',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/20',
  },
  rose: {
    bg: 'bg-rose-500/10 dark:bg-rose-500/20',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-500/20',
  },
  sky: {
    bg: 'bg-sky-500/10 dark:bg-sky-500/20',
    text: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-500/20',
  },
  ink: {
    bg: 'bg-ink-100 dark:bg-ink-800',
    text: 'text-ink-600 dark:text-ink-300',
    border: 'border-ink-200 dark:border-ink-700',
  },
};

export default function KPIGrid({ items = [], className = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {items.map((kpi, idx) => {
        const accent = ACCENT_STYLES[kpi.accent] || ACCENT_STYLES.indigo;
        const Icon = kpi.icon || Activity;

        return (
          <div
            key={kpi.key || kpi.label || idx}
            className="group relative rounded-2xl border border-ink-100 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-500 dark:text-ink-400 line-clamp-1">
                {kpi.label}
              </span>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${accent.bg} ${accent.text}`}
              >
                <Icon size={18} />
              </div>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
                {kpi.value ?? 0}
              </span>
              {kpi.unit && (
                <span className="text-xs font-medium text-ink-400 dark:text-ink-500">
                  {kpi.unit}
                </span>
              )}
            </div>

            {/* Trend or helper subtitle */}
            <div className="mt-2.5 flex items-center justify-between text-[11px]">
              {kpi.trend ? (
                <div
                  className={`flex items-center gap-1 font-semibold ${
                    kpi.trend.direction === 'up'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : kpi.trend.direction === 'down'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-ink-500'
                  }`}
                >
                  {kpi.trend.direction === 'up' ? (
                    <TrendingUp size={12} />
                  ) : kpi.trend.direction === 'down' ? (
                    <TrendingDown size={12} />
                  ) : null}
                  <span>{kpi.trend.value}</span>
                </div>
              ) : kpi.subtitle ? (
                <span className="text-ink-400 dark:text-ink-500">{kpi.subtitle}</span>
              ) : (
                <span className="text-ink-300 dark:text-ink-600">Verified record</span>
              )}

              {kpi.source && (
                <span
                  title={`Source: ${kpi.source}`}
                  className="cursor-help rounded-md bg-ink-50 px-1.5 py-0.5 text-[10px] text-ink-400 dark:bg-ink-800 dark:text-ink-400"
                >
                  Source
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
