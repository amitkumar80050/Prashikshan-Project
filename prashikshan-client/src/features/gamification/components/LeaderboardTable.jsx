import React from 'react';
import { Crown, Medal, Flame, Trophy, User, School, Sparkles } from 'lucide-react';
import { useSelector } from 'react-redux';

export default function LeaderboardTable({
  leaderboard = [],
  isLoading = false,
  timeframe = 'all_time',
  scope = 'global',
  onTimeframeChange,
  onScopeChange,
}) {
  const currentUser = useSelector((state) => state.auth?.user);

  const top3 = leaderboard.slice(0, 3);
  const remaining = leaderboard.slice(3);

  // Podium order: 2nd, 1st, 3rd for traditional pedestal layout
  const podium = [
    { rank: 2, item: top3[1], color: 'from-slate-400 to-slate-600', border: 'border-slate-300', height: 'h-48' },
    { rank: 1, item: top3[0], color: 'from-amber-400 to-yellow-500', border: 'border-amber-300', height: 'h-56' },
    { rank: 3, item: top3[2], color: 'from-amber-600 to-orange-700', border: 'border-orange-300', height: 'h-44' },
  ];

  return (
    <div className="space-y-6">
      {/* Timeframe & Scope Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-ink-200/90 bg-paper p-3 shadow-sm">
        {/* Timeframe selector */}
        <div className="flex items-center gap-1 rounded-xl bg-ink-100/70 p-1 dark:bg-ink-800">
          {[
            { id: 'all_time', label: 'All-Time' },
            { id: 'monthly', label: 'This Month' },
            { id: 'weekly', label: 'This Week' },
          ].map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => onTimeframeChange(tf.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                timeframe === tf.id
                  ? 'bg-paper text-accent-700 shadow-sm dark:bg-ink-900 dark:text-accent-300'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        {/* Scope selector */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onScopeChange('global')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
              scope === 'global'
                ? 'border-accent-500 bg-accent-50 text-accent-700 shadow-sm dark:bg-accent-950/40 dark:text-accent-300'
                : 'border-ink-200 bg-paper text-ink-600 hover:bg-ink-50'
            }`}
          >
            Global Network
          </button>
          <button
            type="button"
            onClick={() => onScopeChange('college')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
              scope === 'college'
                ? 'border-accent-500 bg-accent-50 text-accent-700 shadow-sm dark:bg-accent-950/40 dark:text-accent-300'
                : 'border-ink-200 bg-paper text-ink-600 hover:bg-ink-50'
            }`}
          >
            My College
          </button>
        </div>
      </div>

      {/* Top 3 Podium (if at least 1 person exists) */}
      {top3.length > 0 && (
        <div className="pt-8 pb-4">
          <div className="flex items-end justify-center gap-3 sm:gap-6 max-w-xl mx-auto">
            {podium.map(({ rank, item, color, border, height }) => {
              if (!item) return null;
              const name =
                [item.user?.firstName, item.user?.lastName].filter(Boolean).join(' ') ||
                'Anonymous Learner';

              return (
                <div key={rank} className="flex flex-col items-center flex-1">
                  {/* Avatar & Crown/Medal */}
                  <div className="relative mb-2 flex flex-col items-center">
                    {rank === 1 && (
                      <Crown size={24} className="text-amber-500 animate-bounce -mb-1" />
                    )}
                    <div
                      className={`relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 p-0.5 shadow-md ${border}`}
                    >
                      {item.user?.profile?.avatar ? (
                        <img
                          src={item.user.profile.avatar}
                          alt={name}
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-ink-200 text-ink-600 font-bold text-sm">
                          <User size={20} />
                        </div>
                      )}
                      <span
                        className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr ${color} text-white text-xs font-black shadow`}
                      >
                        {rank}
                      </span>
                    </div>
                  </div>

                  {/* Name & Score */}
                  <div className="text-center w-full px-1 mb-2">
                    <p className="font-semibold text-xs text-ink-900 truncate">{name}</p>
                    <p className="text-xs font-extrabold text-accent-600 tabular-nums">
                      {(item.score || item.totalXP || 0).toLocaleString()} XP
                    </p>
                  </div>

                  {/* Pedestal Box */}
                  <div
                    className={`w-full ${height} rounded-t-2xl border-t border-x ${border} bg-gradient-to-b from-paper to-ink-50/60 p-3 flex flex-col items-center justify-start shadow-sm dark:to-ink-900/40`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400">
                      Lv.{item.level || 1}
                    </span>
                    <span className="text-[10px] text-ink-500 truncate max-w-full text-center mt-1">
                      {item.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Ranked Table */}
      <div className="rounded-2xl border border-ink-200/90 bg-paper shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50/70 text-ink-600 font-semibold">
              <th className="py-3.5 px-4 w-14 text-center">Rank</th>
              <th className="py-3.5 px-4">Learner</th>
              <th className="py-3.5 px-4 hidden sm:table-cell">Institution</th>
              <th className="py-3.5 px-4 text-center">Streak</th>
              <th className="py-3.5 px-4 text-right">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 text-ink-800">
            {leaderboard.map((row) => {
              const name =
                [row.user?.firstName, row.user?.lastName].filter(Boolean).join(' ') || 'Learner';
              const isSelf =
                currentUser && String(currentUser._id || currentUser.id) === String(row.user?._id || row.user);

              return (
                <tr
                  key={row._id}
                  className={`transition-colors ${
                    isSelf
                      ? 'bg-accent-50/70 font-semibold dark:bg-accent-950/30'
                      : 'hover:bg-ink-50/50'
                  }`}
                >
                  <td className="py-3 px-4 text-center font-bold tabular-nums">
                    {row.rank === 1 ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white shadow-sm font-black text-xs">
                        1
                      </span>
                    ) : row.rank === 2 ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-400 text-white shadow-sm font-black text-xs">
                        2
                      </span>
                    ) : row.rank === 3 ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-700 text-white shadow-sm font-black text-xs">
                        3
                      </span>
                    ) : (
                      <span className="text-ink-500">#{row.rank}</span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      {row.user?.profile?.avatar ? (
                        <img
                          src={row.user.profile.avatar}
                          alt={name}
                          className="h-8 w-8 rounded-full object-cover border border-ink-200"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-200 text-ink-600 font-bold text-xs">
                          <User size={13} />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-ink-900 leading-tight">
                          {name} {isSelf && <span className="text-[10px] text-accent-600">(You)</span>}
                        </p>
                        <p className="text-[11px] text-ink-400">
                          Lv.{row.level || 1} · {row.title}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 hidden sm:table-cell text-ink-500">
                    {row.college?.name || 'Prashikshan Global'}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                      <Flame size={12} className="text-amber-500" />
                      {row.currentStreak || 0}d
                    </span>
                  </td>

                  <td className="py-3 px-4 text-right font-bold text-accent-700 dark:text-accent-400 tabular-nums">
                    {(row.score || row.totalXP || 0).toLocaleString()} XP
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {leaderboard.length === 0 && !isLoading && (
          <div className="p-8 text-center text-xs text-ink-500">
            No rankings calculated for this timeframe yet.
          </div>
        )}
      </div>
    </div>
  );
}
