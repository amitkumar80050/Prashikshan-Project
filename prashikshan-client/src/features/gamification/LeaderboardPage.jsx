import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trophy, Sparkles } from 'lucide-react';
import { useGetGamificationLeaderboardQuery } from './gamificationApi';
import LeaderboardTable from './components/LeaderboardTable';
import Button from '../../components/Button';

export default function LeaderboardPage() {
  const [timeframe, setTimeframe] = useState('all_time');
  const [scope, setScope] = useState('global');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching } = useGetGamificationLeaderboardQuery({
    timeframe,
    scope,
    page,
    limit: 25,
  });

  const leaderboard = data?.leaderboard || [];
  const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div>
        <Link
          to="/gamification"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-accent-600 transition-colors mb-1"
        >
          <ArrowLeft size={15} /> Back to Gamification Hub
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 flex items-center gap-2">
          <Trophy size={28} className="text-amber-500" />
          <span>Campus Leaderboard & Rankings</span>
        </h1>
        <p className="text-xs sm:text-sm text-ink-500 mt-0.5">
          See where you stand among top learners across live projects, course completions, and community solutions.
        </p>
      </div>

      {/* Main Leaderboard with podium and table */}
      <LeaderboardTable
        leaderboard={leaderboard}
        isLoading={isLoading || isFetching}
        timeframe={timeframe}
        scope={scope}
        onTimeframeChange={(tf) => {
          setTimeframe(tf);
          setPage(1);
        }}
        onScopeChange={(sc) => {
          setScope(sc);
          setPage(1);
        }}
      />

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs font-medium text-ink-600 tabular-nums px-2">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages || isFetching}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
