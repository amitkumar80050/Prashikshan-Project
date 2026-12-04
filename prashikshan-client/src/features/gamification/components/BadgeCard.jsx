import React from 'react';
import {
  Award,
  Flame,
  Zap,
  Crown,
  BookOpen,
  FolderKanban,
  MessageSquare,
  CheckCircle2,
  Trophy,
  Sparkles,
  Star,
  Lock,
  Check,
} from 'lucide-react';

const ICON_MAP = {
  flame: Flame,
  zap: Zap,
  crown: Crown,
  'book-open': BookOpen,
  award: Award,
  'folder-kanban': FolderKanban,
  'message-square': MessageSquare,
  'check-circle-2': CheckCircle2,
  trophy: Trophy,
  sparkles: Sparkles,
  star: Star,
};

const TIER_STYLES = {
  bronze: {
    badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300',
    card: 'border-amber-200 hover:border-amber-400 hover:shadow-amber-500/10',
    iconBg: 'from-amber-600 to-amber-800 text-amber-100',
  },
  silver: {
    badge: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200',
    card: 'border-slate-300 hover:border-slate-400 hover:shadow-slate-500/10',
    iconBg: 'from-slate-500 to-slate-700 text-slate-100',
  },
  gold: {
    badge: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-950/50 dark:text-yellow-300',
    card: 'border-yellow-300 hover:border-yellow-500 hover:shadow-yellow-500/15',
    iconBg: 'from-yellow-500 via-amber-500 to-yellow-600 text-white',
  },
  platinum: {
    badge: 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950/50 dark:text-cyan-300',
    card: 'border-cyan-300 hover:border-cyan-500 hover:shadow-cyan-500/15',
    iconBg: 'from-cyan-500 to-blue-600 text-white',
  },
  diamond: {
    badge: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/50 dark:text-purple-300',
    card: 'border-purple-300 hover:border-purple-500 hover:shadow-purple-500/20',
    iconBg: 'from-purple-600 via-pink-600 to-indigo-600 text-white',
  },
};

export default function BadgeCard({ badge }) {
  const IconComponent = ICON_MAP[badge.icon] || Award;
  const tierStyle = TIER_STYLES[badge.tier] || TIER_STYLES.bronze;
  const isUnlocked = Boolean(badge.isUnlocked);

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border bg-paper p-5 shadow-sm transition-all duration-200 ${
        tierStyle.card
      } ${isUnlocked ? 'hover:-translate-y-1 hover:shadow-md' : 'opacity-75 hover:opacity-90'}`}
    >
      <div>
        {/* Header: Tier pill & status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tierStyle.badge}`}
          >
            {badge.tier}
          </span>

          {isUnlocked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400">
              <Check size={11} className="stroke-[3]" /> Unlocked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-500 dark:bg-ink-800">
              <Lock size={10} /> Locked
            </span>
          )}
        </div>

        {/* Icon & Title */}
        <div className="flex items-center gap-3.5 mb-2.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr shadow-md transition-transform group-hover:scale-105 ${
              isUnlocked ? tierStyle.iconBg : 'from-ink-300 to-ink-400 text-ink-100 dark:from-ink-700 dark:to-ink-800'
            }`}
          >
            <IconComponent size={24} className={isUnlocked ? 'drop-shadow' : ''} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink-900 leading-snug group-hover:text-accent-600 transition-colors">
              {badge.name}
            </h3>
            <span className="text-[11px] font-semibold text-accent-600 dark:text-accent-400">
              +{badge.xpReward} XP
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed mb-3">
          {badge.description}
        </p>
      </div>

      {/* Footer Info */}
      <div className="border-t border-ink-100/80 pt-2.5 text-[11px]">
        {isUnlocked ? (
          <span className="text-ink-400">
            Earned on {new Date(badge.unlockedAt).toLocaleDateString()}
          </span>
        ) : (
          <span className="text-ink-500 font-medium">
            Requirement: {badge.criteria?.metric?.replace(/_/g, ' ')} ({badge.criteria?.count || 1})
          </span>
        )}
      </div>
    </div>
  );
}
