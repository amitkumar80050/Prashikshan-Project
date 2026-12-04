import React from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Award,
  Flame,
  Target,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  FolderKanban,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import {
  useGetGamificationProfileQuery,
  useGetGamificationBadgesQuery,
  useGetGamificationChallengesQuery,
  useGetGamificationLeaderboardQuery,
  useClaimGamificationChallengeMutation,
} from './gamificationApi';
import XPProgress from './components/XPProgress';
import StreakWidget from './components/StreakWidget';
import BadgeCard from './components/BadgeCard';
import Button from '../../components/Button';

export default function GamificationDashboardPage() {
  const { data: profile, isLoading: isProfileLoading } = useGetGamificationProfileQuery();
  const { data: badges = [] } = useGetGamificationBadgesQuery();
  const { data: challenges = [] } = useGetGamificationChallengesQuery();
  const { data: leaderboardData } = useGetGamificationLeaderboardQuery({
    timeframe: 'all_time',
    scope: 'global',
    limit: 5,
  });

  const [claimChallenge, { isLoading: isClaiming }] = useClaimGamificationChallengeMutation();

  const unlockedBadges = badges.filter((b) => b.isUnlocked);
  const activeChallenges = challenges.filter((c) => !c.isClaimed).slice(0, 3);
  const topLeaderboard = leaderboardData?.leaderboard || [];

  const handleClaim = async (challengeId) => {
    try {
      await claimChallenge(challengeId).unwrap();
    } catch (err) {
      console.error('Failed to claim challenge:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Top Banner Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700 dark:bg-accent-950/40 dark:text-accent-300 mb-1">
            <Sparkles size={13} />
            <span>Learning Achievements & Rewards</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900">
            Gamification Hub
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-0.5">
            Level up your engineering career with XP, earn accredited skill badges, and compete with peers nationwide.
          </p>
        </div>

        {/* Quick Nav Links */}
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/gamification/badges">
            <Button variant="outline" size="sm">
              <Award size={15} /> Badge Showcase
            </Button>
          </Link>
          <Link to="/gamification/challenges">
            <Button variant="outline" size="sm">
              <Target size={15} /> Challenges
            </Button>
          </Link>
          <Link to="/gamification/leaderboard">
            <Button variant="accent" size="sm">
              <Trophy size={15} /> Leaderboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Grid: Left (Progress & Quests) | Right (Streak & Rankings) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* XP Progress Hero Component */}
          <XPProgress
            level={profile?.level || 1}
            title={profile?.title || 'Novice Learner'}
            totalXP={profile?.totalXP || 0}
            currentLevelMinXP={profile?.currentLevelMinXP || 0}
            nextLevelXP={profile?.nextLevelXP || 250}
            progressPercent={profile?.progressPercent || 0}
            rank={profile?.rank || 1}
          />

          {/* Active Challenges Preview */}
          <div className="rounded-3xl border border-ink-200/90 bg-paper p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-50 text-accent-600 dark:bg-accent-950/50">
                  <Target size={18} />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-ink-900">
                    Active Quests & Challenges
                  </h3>
                  <p className="text-[11px] text-ink-400">Complete tasks to unlock bonus XP rewards</p>
                </div>
              </div>

              <Link
                to="/gamification/challenges"
                className="text-xs font-semibold text-accent-600 hover:text-accent-700 flex items-center gap-1"
              >
                View all <ChevronRight size={14} />
              </Link>
            </div>

            <div className="space-y-3">
              {activeChallenges.map((ch) => {
                const canClaim = ch.isCompleted && !ch.isClaimed;

                return (
                  <div
                    key={ch._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 transition hover:border-accent-300 dark:bg-ink-900/30"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-accent-100 px-2 py-0.5 text-[10px] font-bold uppercase text-accent-800 dark:bg-accent-950/60 dark:text-accent-300">
                          {ch.type}
                        </span>
                        <h4 className="font-semibold text-sm text-ink-900">{ch.title}</h4>
                      </div>
                      <p className="text-xs text-ink-500">{ch.description}</p>

                      {/* Progress bar */}
                      <div className="flex items-center gap-2 pt-1">
                        <div className="h-2 w-36 overflow-hidden rounded-full bg-ink-200/70 dark:bg-ink-800">
                          <div
                            className="h-full rounded-full bg-accent-600"
                            style={{ width: `${ch.progressPercent || 0}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-ink-500 tabular-nums">
                          {ch.currentProgress}/{ch.targetCount}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <span className="text-xs font-extrabold text-accent-600 dark:text-accent-400">
                        +{ch.xpReward} XP
                      </span>

                      {canClaim ? (
                        <Button
                          variant="accent"
                          size="sm"
                          onClick={() => handleClaim(ch._id)}
                          disabled={isClaiming}
                          className="bg-emerald-600 hover:bg-emerald-700 text-xs py-1.5"
                        >
                          Claim Reward
                        </Button>
                      ) : (
                        <span className="rounded-lg bg-ink-200/60 px-2.5 py-1 text-xs font-medium text-ink-500">
                          In Progress
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {activeChallenges.length === 0 && (
                <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-xs text-ink-500">
                  All active challenges claimed! Check back tomorrow for daily reset.
                </div>
              )}
            </div>
          </div>

          {/* Badges Showcase Preview */}
          <div className="rounded-3xl border border-ink-200/90 bg-paper p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50">
                  <Award size={18} />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-ink-900">
                    Badge Showcase ({unlockedBadges.length}/{badges.length} Unlocked)
                  </h3>
                  <p className="text-[11px] text-ink-400">Milestones proving your domain competency</p>
                </div>
              </div>

              <Link
                to="/gamification/badges"
                className="text-xs font-semibold text-accent-600 hover:text-accent-700 flex items-center gap-1"
              >
                Browse catalog <ChevronRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {badges.slice(0, 4).map((badge) => (
                <BadgeCard key={badge._id} badge={badge} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col: Streak + Top 5 Leaderboard + Activity Guide) */}
        <div className="space-y-6">
          {/* Daily Streak Widget */}
          <StreakWidget
            currentStreak={profile?.currentStreak || 0}
            longestStreak={profile?.longestStreak || 0}
            lastActiveDate={profile?.lastActiveDate}
          />

          {/* Top 5 Leaderboard Card */}
          <div className="rounded-3xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-ink-900">
                <Trophy size={16} className="text-amber-500" />
                <span>Top Campus Leaders</span>
              </div>
              <Link
                to="/gamification/leaderboard"
                className="text-xs font-semibold text-accent-600 hover:text-accent-700"
              >
                Full Board
              </Link>
            </div>

            <div className="space-y-2">
              {topLeaderboard.map((row) => {
                const name =
                  [row.user?.firstName, row.user?.lastName].filter(Boolean).join(' ') || 'Learner';

                return (
                  <div
                    key={row._id}
                    className="flex items-center justify-between gap-2 rounded-xl p-2.5 transition hover:bg-ink-50/70"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                          row.rank === 1
                            ? 'bg-amber-400 text-white shadow-sm'
                            : row.rank === 2
                            ? 'bg-slate-400 text-white'
                            : row.rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-ink-100 text-ink-500'
                        }`}
                      >
                        {row.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-xs text-ink-900 truncate">{name}</p>
                        <p className="text-[10px] text-ink-400 truncate">{row.college?.name || 'Prashikshan'}</p>
                      </div>
                    </div>

                    <span className="font-bold text-xs text-accent-700 dark:text-accent-400 tabular-nums">
                      {row.totalXP?.toLocaleString()} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* How to Earn XP Card */}
          <div className="rounded-3xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-3 text-xs">
            <h4 className="font-bold text-ink-900 text-sm flex items-center gap-1.5">
              <Sparkles size={14} className="text-accent-600" />
              <span>How to Earn XP</span>
            </h4>
            <div className="space-y-2 text-ink-600">
              <div className="flex items-center justify-between border-b border-ink-100 pb-1.5">
                <span>Daily Platform Check-in</span>
                <span className="font-bold text-accent-600">+25 XP</span>
              </div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-1.5">
                <span>Complete Certified Course</span>
                <span className="font-bold text-accent-600">+150 XP</span>
              </div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-1.5">
                <span>Submit Live Capstone Project</span>
                <span className="font-bold text-accent-600">+200 XP</span>
              </div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-1.5">
                <span>Accepted Forum Answer</span>
                <span className="font-bold text-accent-600">+100 XP</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Hackathon Submission</span>
                <span className="font-bold text-accent-600">+250 XP</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
