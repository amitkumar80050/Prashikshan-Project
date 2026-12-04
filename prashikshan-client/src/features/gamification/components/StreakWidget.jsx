import React from 'react';
import { Flame, Check, Sparkles, Loader2, Calendar } from 'lucide-react';
import { useClaimDailyCheckinMutation } from '../gamificationApi';
import Button from '../../../components/Button';

export default function StreakWidget({
  currentStreak = 0,
  longestStreak = 0,
  lastActiveDate = null,
}) {
  const [claimCheckin, { isLoading }] = useClaimDailyCheckinMutation();

  const isTodayCheckedIn = Boolean(
    lastActiveDate &&
      new Date(lastActiveDate).toISOString().slice(0, 10) ===
        new Date().toISOString().slice(0, 10)
  );

  const handleClaim = async () => {
    try {
      await claimCheckin().unwrap();
    } catch (err) {
      console.error('Failed to claim daily checkin:', err);
    }
  };

  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const todayDayIdx = (new Date().getDay() + 6) % 7; // Monday = 0, Sunday = 6

  return (
    <div className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-paper via-amber-50/40 to-orange-50/40 p-5 shadow-sm dark:border-amber-900/50 dark:from-paper dark:via-amber-950/20 dark:to-orange-950/20 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md shadow-orange-500/20">
            <Flame size={22} className="animate-pulse" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-ink-900 flex items-center gap-1.5">
              <span>{currentStreak} Days Streak</span>
            </h3>
            <p className="text-[11px] text-ink-500">Longest: {longestStreak} days</p>
          </div>
        </div>

        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          Daily Activity
        </span>
      </div>

      {/* 7-Day Activity Indicator */}
      <div className="rounded-2xl border border-ink-100 bg-paper/80 p-3 shadow-inner">
        <div className="flex items-center justify-between gap-1">
          {daysOfWeek.map((day, idx) => {
            const isCompleted = idx < todayDayIdx || (idx === todayDayIdx && isTodayCheckedIn);
            const isToday = idx === todayDayIdx;

            return (
              <div key={idx} className="flex flex-col items-center gap-1 flex-1">
                <span className="text-[10px] font-medium text-ink-400">{day}</span>
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                    isCompleted
                      ? 'bg-amber-500 text-white shadow-sm shadow-amber-500/20'
                      : isToday
                      ? 'border-2 border-dashed border-amber-500 text-amber-600 bg-amber-50'
                      : 'bg-ink-100 text-ink-400 dark:bg-ink-800'
                  }`}
                >
                  {isCompleted ? <Check size={12} className="stroke-[3]" /> : idx + 1}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Claim Button */}
      <div>
        {isTodayCheckedIn ? (
          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 py-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <Check size={14} className="stroke-[2.5]" />
            <span>Daily +25 XP Claimed for Today!</span>
          </div>
        ) : (
          <Button
            variant="accent"
            onClick={handleClaim}
            disabled={isLoading}
            className="w-full justify-center bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-md shadow-orange-500/20 py-2.5"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Sparkles size={16} />
            )}
            <span>Claim Daily Check-in (+25 XP)</span>
          </Button>
        )}
      </div>
    </div>
  );
}
