import React from 'react';
import { Sparkles, Trophy, ChevronRight } from 'lucide-react';

export default function XPProgress({
  level = 1,
  title = 'Novice Learner',
  totalXP = 0,
  currentLevelMinXP = 0,
  nextLevelXP = 250,
  progressPercent = 0,
  rank = 1,
}) {
  const xpNeeded = Math.max(0, nextLevelXP - totalXP);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-accent-300/60 bg-gradient-to-br from-paper via-accent-50/30 to-indigo-50/40 p-6 shadow-md dark:border-accent-800/60 dark:from-paper dark:via-accent-950/20 dark:to-indigo-950/20">
      {/* Decorative Glow */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent-500/10 blur-3xl" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Level and Title */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-accent-600 via-indigo-600 to-accent-500 text-white shadow-lg shadow-accent-500/25">
            <Trophy size={28} className="drop-shadow" />
            <span className="absolute -bottom-1 -right-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-ink-900 shadow">
              Lv.{level}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-ink-900">{title}</h2>
              <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-semibold text-accent-800 dark:bg-accent-950/50 dark:text-accent-300">
                Rank #{rank}
              </span>
            </div>
            <p className="text-xs text-ink-500 mt-0.5">
              Keep solving challenges and contributing to climb the ranks.
            </p>
          </div>
        </div>

        {/* XP Counter */}
        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Total Experience</p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-accent-700 dark:text-accent-400 tabular-nums">
            {totalXP.toLocaleString()}{' '}
            <span className="text-xs font-bold text-ink-500 tracking-normal">XP</span>
          </p>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-ink-600 dark:text-ink-300">
          <span className="flex items-center gap-1 text-accent-700 dark:text-accent-400">
            <Sparkles size={13} /> {progressPercent}% to Level {level + 1}
          </span>
          <span className="tabular-nums">
            {xpNeeded > 0 ? `${xpNeeded.toLocaleString()} XP to level up` : 'Max Level Reached!'}
          </span>
        </div>

        <div className="relative h-3 w-full overflow-hidden rounded-full bg-ink-200/60 dark:bg-ink-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-500 via-indigo-500 to-emerald-400 transition-all duration-700 shadow-sm"
            style={{ width: `${Math.min(100, Math.max(4, progressPercent))}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-ink-400 tabular-nums">
          <span>{currentLevelMinXP.toLocaleString()} XP</span>
          <span>{nextLevelXP.toLocaleString()} XP</span>
        </div>
      </div>
    </div>
  );
}
