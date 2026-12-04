import { Trophy, Award, Github, ExternalLink, Video, Star, Users, Crown } from 'lucide-react';

export default function Leaderboard({ standings = [], isPublished = false }) {
  if (!isPublished && standings.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
        <Trophy size={48} className="mx-auto text-amber-400 animate-bounce" />
        <h3 className="mt-4 font-display text-lg font-bold text-ink-900 dark:text-white">
          Judging Underway
        </h3>
        <p className="mt-1 text-xs text-ink-500 max-w-sm mx-auto">
          Our panel of industry judges is currently evaluating prototypes and test runs. The final rankings and winners will be revealed shortly!
        </p>
      </div>
    );
  }

  const topThree = standings.slice(0, 3);
  const remaining = standings.slice(3);

  return (
    <div className="space-y-8">
      {/* Top 3 Podium (Gold, Silver, Bronze) */}
      {topThree.length > 0 && (
        <div>
          <h3 className="text-center font-display text-xs font-bold uppercase tracking-widest text-ink-400 mb-6">
            Winners Podium
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
            {/* 2nd Place */}
            {topThree[1] && (
              <div className="order-2 sm:order-1 flex flex-col items-center rounded-3xl border border-slate-200 bg-gradient-to-b from-slate-50 to-paper p-5 shadow-card dark:border-slate-800 dark:from-slate-900/50 dark:to-ink-900 sm:pb-8">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-200 text-slate-700 shadow-md dark:bg-slate-800 dark:text-slate-300">
                  <span className="font-display text-lg font-black">2</span>
                </div>
                <span className="mt-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  1st Runner-Up
                </span>
                <h4 className="mt-1 font-display text-base font-bold text-ink-900 dark:text-white text-center line-clamp-1">
                  {topThree[1].teamName}
                </h4>
                <p className="mt-0.5 text-xs text-accent-600 dark:text-accent-400 text-center line-clamp-1">
                  {topThree[1].projectTitle}
                </p>

                <div className="mt-3 flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {topThree[1].averageScore?.toFixed(1)} / 10
                </div>

                {topThree[1].prizeWon && (
                  <p className="mt-2 rounded-lg bg-slate-200/60 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                    {topThree[1].prizeWon}
                  </p>
                )}
              </div>
            )}

            {/* 1st Place (Grand Champion) */}
            {topThree[0] && (
              <div className="order-1 sm:order-2 flex flex-col items-center rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/80 via-amber-100/30 to-paper p-6 shadow-xl dark:border-amber-700 dark:from-amber-950/40 dark:to-ink-900 sm:pb-12 sm:-translate-y-4">
                <div className="relative">
                  <Crown size={28} className="absolute -top-6 left-1/2 -translate-x-1/2 text-amber-500" />
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-tr from-amber-400 to-amber-200 text-amber-950 shadow-lg">
                    <Trophy size={28} />
                  </div>
                </div>
                <span className="mt-3 text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  Grand Champion 🏆
                </span>
                <h4 className="mt-1 font-display text-lg font-black text-ink-900 dark:text-white text-center line-clamp-1">
                  {topThree[0].teamName}
                </h4>
                <p className="mt-0.5 text-xs text-accent-600 dark:text-accent-400 text-center font-medium line-clamp-1">
                  {topThree[0].projectTitle}
                </p>

                <div className="mt-3 flex items-center gap-1.5 rounded-full bg-amber-200 px-3.5 py-1 text-sm font-black text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 shadow-sm">
                  <Star size={15} className="fill-amber-500 text-amber-500" />
                  {topThree[0].averageScore?.toFixed(1)} / 10
                </div>

                {topThree[0].prizeWon && (
                  <p className="mt-2.5 rounded-lg bg-amber-200/80 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-900/80 dark:text-amber-200">
                    {topThree[0].prizeWon}
                  </p>
                )}
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] && (
              <div className="order-3 flex flex-col items-center rounded-3xl border border-amber-800/20 bg-gradient-to-b from-amber-900/10 to-paper p-5 shadow-card dark:border-amber-900/40 dark:from-amber-950/20 dark:to-ink-900 sm:pb-6">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-amber-100 text-amber-800 shadow-md dark:bg-amber-900/40 dark:text-amber-400">
                  <span className="font-display text-lg font-black">3</span>
                </div>
                <span className="mt-2 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  2nd Runner-Up
                </span>
                <h4 className="mt-1 font-display text-base font-bold text-ink-900 dark:text-white text-center line-clamp-1">
                  {topThree[2].teamName}
                </h4>
                <p className="mt-0.5 text-xs text-accent-600 dark:text-accent-400 text-center line-clamp-1">
                  {topThree[2].projectTitle}
                </p>

                <div className="mt-3 flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {topThree[2].averageScore?.toFixed(1)} / 10
                </div>

                {topThree[2].prizeWon && (
                  <p className="mt-2 rounded-lg bg-amber-100/60 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-300">
                    {topThree[2].prizeWon}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Complete Rankings Table */}
      <div className="overflow-hidden rounded-2xl border border-ink-100 bg-paper shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="border-b border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/50">
          <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white">
            Overall Team Rankings
          </h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-ink-100 bg-ink-50/30 uppercase tracking-wider text-ink-400 dark:border-ink-800 dark:bg-ink-800/30">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Team & Project</th>
                <th className="px-4 py-3">Track</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Award / Prize</th>
                <th className="px-4 py-3 text-right">Links</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {standings.map((sub, index) => {
                const rank = sub.rank || index + 1;
                return (
                  <tr
                    key={index}
                    className={`transition-colors hover:bg-ink-50/40 dark:hover:bg-ink-800/40 ${
                      rank === 1 ? 'bg-amber-50/20 dark:bg-amber-950/10' : ''
                    }`}
                  >
                    {/* Rank */}
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                          rank === 1
                            ? 'bg-amber-400 text-amber-950 font-black'
                            : rank === 2
                            ? 'bg-slate-300 text-slate-800'
                            : rank === 3
                            ? 'bg-amber-800 text-amber-100'
                            : 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300'
                        }`}
                      >
                        {rank}
                      </span>
                    </td>

                    {/* Team & Project */}
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-ink-900 dark:text-white">{sub.teamName}</p>
                      <p className="text-xs text-accent-600 dark:text-accent-400 font-medium line-clamp-1">
                        {sub.projectTitle}
                      </p>
                    </td>

                    {/* Track */}
                    <td className="px-4 py-3.5 text-ink-600 dark:text-ink-400">
                      <span className="rounded-md bg-ink-50 px-2 py-0.5 text-[11px] font-medium dark:bg-ink-800">
                        {sub.track}
                      </span>
                    </td>

                    {/* Score */}
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-ink-900 dark:text-white">
                        {sub.averageScore?.toFixed(1) || '0.0'}
                      </span>{' '}
                      <span className="text-[10px] text-ink-400">/ 10</span>
                    </td>

                    {/* Award / Prize */}
                    <td className="px-4 py-3.5">
                      {sub.prizeWon ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                          <Award size={12} /> {sub.prizeWon}
                        </span>
                      ) : (
                        <span className="text-ink-400 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Demo / Repo Links */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {sub.repositoryUrl && (
                          <a
                            href={sub.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
                            title="GitHub Repository"
                          >
                            <Github size={15} />
                          </a>
                        )}
                        {sub.liveDemoUrl && (
                          <a
                            href={sub.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
                            title="Live Demo"
                          >
                            <ExternalLink size={15} />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
