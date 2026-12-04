import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Target,
  Sparkles,
  CheckCircle2,
  Clock,
  Award,
  Loader2,
  Check,
} from 'lucide-react';
import {
  useGetGamificationChallengesQuery,
  useClaimGamificationChallengeMutation,
} from './gamificationApi';
import Button from '../../components/Button';

export default function ChallengesPage() {
  const { data: challenges = [], isLoading } = useGetGamificationChallengesQuery();
  const [claimChallenge, { isLoading: isClaiming }] = useClaimGamificationChallengeMutation();

  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'daily' | 'weekly' | 'milestone'

  const handleClaim = async (challengeId) => {
    try {
      await claimChallenge(challengeId).unwrap();
    } catch (err) {
      console.error('Failed to claim challenge reward:', err);
    }
  };

  const filteredChallenges = challenges.filter((c) => {
    if (typeFilter !== 'all' && c.type !== typeFilter) return false;
    return true;
  });

  const completedCount = challenges.filter((c) => c.isCompleted).length;
  const claimedCount = challenges.filter((c) => c.isClaimed).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/gamification"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-accent-600 transition-colors mb-1"
          >
            <ArrowLeft size={15} /> Back to Gamification Hub
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 flex items-center gap-2">
            <Target size={28} className="text-accent-600" />
            <span>Quests & Challenges</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-0.5">
            Complete daily, weekly, and milestone quests to accelerate your XP and unlock accredited badges.
          </p>
        </div>

        {/* Quest stats */}
        <div className="flex items-center gap-4 rounded-2xl border border-accent-200/90 bg-accent-50/50 p-4 shadow-sm dark:border-accent-900/50 dark:bg-accent-950/20">
          <div>
            <p className="text-xs text-accent-800 dark:text-accent-300 font-semibold">Quests Completed</p>
            <p className="font-display text-lg font-extrabold text-accent-900 dark:text-accent-200 tabular-nums">
              {completedCount} of {challenges.length}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-600 font-bold text-white text-xs shadow">
            {claimedCount} Claimed
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 rounded-2xl border border-ink-200/90 bg-paper p-2 shadow-sm overflow-x-auto scrollbar-none">
        {[
          { id: 'all', label: 'All Quests' },
          { id: 'daily', label: 'Daily Challenges' },
          { id: 'weekly', label: 'Weekly Sprints' },
          { id: 'milestone', label: 'Milestones' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTypeFilter(tab.id)}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition ${
              typeFilter === tab.id
                ? 'bg-accent-600 text-white shadow-sm'
                : 'text-ink-600 hover:bg-ink-100 dark:text-ink-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Challenges List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-paper/60 animate-pulse border border-ink-100" />
          ))}
        </div>
      ) : filteredChallenges.length > 0 ? (
        <div className="space-y-4">
          {filteredChallenges.map((ch) => {
            const canClaim = ch.isCompleted && !ch.isClaimed;

            return (
              <div
                key={ch._id}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border p-5 shadow-sm transition ${
                  ch.isClaimed
                    ? 'border-ink-200/70 bg-paper opacity-80'
                    : canClaim
                    ? 'border-emerald-300 bg-emerald-50/20 shadow-emerald-500/5'
                    : 'border-ink-200/90 bg-paper hover:border-accent-300'
                }`}
              >
                {/* Info & Progress */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-accent-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-accent-800 dark:bg-accent-950/60 dark:text-accent-300">
                      {ch.type}
                    </span>
                    <span className="rounded-md bg-ink-100 px-2 py-0.5 text-[10px] font-medium capitalize text-ink-600 dark:bg-ink-800">
                      {ch.category}
                    </span>
                    {ch.isClaimed && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-ink-200/80 px-2 py-0.5 text-[10px] font-semibold text-ink-700">
                        <Check size={11} /> Claimed
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base font-bold text-ink-900">{ch.title}</h3>
                  <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed max-w-2xl">
                    {ch.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="flex items-center gap-3 pt-2">
                    <div className="h-2.5 w-48 overflow-hidden rounded-full bg-ink-200/70 dark:bg-ink-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          ch.isCompleted ? 'bg-emerald-500' : 'bg-accent-600'
                        }`}
                        style={{ width: `${ch.progressPercent || 0}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold tabular-nums text-ink-700 dark:text-ink-300">
                      {ch.currentProgress} / {ch.targetCount}
                    </span>
                    <span className="text-[11px] text-ink-400">({ch.progressPercent}%)</span>
                  </div>
                </div>

                {/* Rewards & Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 self-stretch sm:self-auto border-t sm:border-t-0 border-ink-100 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-semibold uppercase text-ink-400">Reward</p>
                    <p className="text-sm font-extrabold text-accent-600 dark:text-accent-400 tabular-nums">
                      +{ch.xpReward} XP
                    </p>
                  </div>

                  <div>
                    {ch.isClaimed ? (
                      <div className="flex items-center gap-1 text-xs font-semibold text-ink-400">
                        <CheckCircle2 size={15} /> Completed & Claimed
                      </div>
                    ) : canClaim ? (
                      <Button
                        variant="accent"
                        size="sm"
                        onClick={() => handleClaim(ch._id)}
                        disabled={isClaiming}
                        className="bg-emerald-600 hover:bg-emerald-700 font-semibold shadow-md shadow-emerald-600/20"
                      >
                        <Sparkles size={14} /> Claim Reward
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-ink-100 px-3 py-1.5 text-xs font-medium text-ink-500">
                        <Clock size={12} /> In Progress
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center space-y-2">
          <Target size={28} className="mx-auto text-ink-400" />
          <h3 className="font-semibold text-ink-800 text-sm">No challenges in this category</h3>
          <p className="text-xs text-ink-500">Check the other tabs to find active quests.</p>
        </div>
      )}
    </div>
  );
}
