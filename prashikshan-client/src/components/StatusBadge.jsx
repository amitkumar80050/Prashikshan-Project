import {
  CheckCircle2,
  Clock,
  Hourglass,
  XCircle,
  Sparkles,
  Send,
  Award,
  Trophy,
  Check,
  AlertTriangle,
  CircleDot,
} from 'lucide-react';

const STATUS_CONFIG = {
  open: {
    icon: Sparkles,
    className:
      'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  },
  active: {
    icon: CheckCircle2,
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  closed: {
    icon: CircleDot,
    className:
      'bg-ink-100 text-ink-700 border-ink-200 dark:bg-ink-800 dark:text-ink-300 dark:border-ink-700',
  },
  pending: {
    icon: Hourglass,
    className:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  verified: {
    icon: CheckCircle2,
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  rejected: {
    icon: XCircle,
    className:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  },
  applied: {
    icon: Send,
    className:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  },
  shortlisted: {
    icon: Award,
    className:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  offered: {
    icon: Trophy,
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  completed: {
    icon: Check,
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  in_progress: {
    icon: Clock,
    className:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  },
};

export default function StatusBadge({ status = 'pending', className = '' }) {
  const normalized = String(status).toLowerCase();
  const config = STATUS_CONFIG[normalized] || {
    icon: CircleDot,
    className:
      'bg-ink-100 text-ink-700 border-ink-200 dark:bg-ink-800 dark:text-ink-300 dark:border-ink-700',
  };
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize select-none ${config.className} ${className}`}
    >
      <Icon size={12} className="shrink-0" />
      <span>{status?.replace(/_/g, ' ')}</span>
    </span>
  );
}
