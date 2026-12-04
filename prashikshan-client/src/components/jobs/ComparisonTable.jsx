import StatusBadge from '../StatusBadge';

export default function ComparisonTable({ candidates = [], onSelectCandidate }) {
  if (!candidates.length) {
    return (
      <p className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-xs text-ink-400">
        Select 2 or more candidates to compare side-by-side.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900">
      <table className="min-w-full divide-y divide-ink-100 text-left text-xs dark:divide-ink-800">
        <thead className="bg-ink-50/80 uppercase tracking-wider text-ink-500 dark:bg-ink-950/50">
          <tr>
            <th className="px-4 py-3 font-semibold">Candidate</th>
            <th className="px-4 py-3 font-semibold">AI Fit</th>
            <th className="px-4 py-3 font-semibold">CGPA</th>
            <th className="px-4 py-3 font-semibold">Matched Skills</th>
            <th className="px-4 py-3 font-semibold">Stage</th>
            <th className="px-4 py-3 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
          {candidates.map((app) => {
            const user = app.studentId?.user;
            const name = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Candidate';
            const matched = app.aiRankDetails?.matchedSkills || [];
            return (
              <tr key={app._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-800/40">
                <td className="px-4 py-3 font-semibold text-ink-900 dark:text-white">{name}</td>
                <td className="px-4 py-3 font-bold text-indigo-600">{app.aiRankScore ?? '—'}%</td>
                <td className="px-4 py-3 text-ink-600 dark:text-ink-300">{app.studentId?.cgpa ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {matched.slice(0, 3).map((s) => (
                      <span key={s} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={app.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectCandidate?.(app._id)}
                    className="font-semibold text-primary-600 hover:underline"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
