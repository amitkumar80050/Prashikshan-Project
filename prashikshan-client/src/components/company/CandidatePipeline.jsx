import { Sparkles } from 'lucide-react';

const STAGES = ['applied', 'shortlisted', 'interviewing', 'offered', 'hired', 'rejected'];

export default function CandidatePipeline({ candidates = [], onStageChange }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {candidates.length === 0 ? (
        <div className="col-span-full rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center text-sm text-ink-400 dark:border-ink-800 dark:bg-ink-900">
          No candidate applications found in your pipeline yet.
        </div>
      ) : (
        candidates.map((app) => {
          const s = app.student;
          const name = s?.user?.name || `${s?.user?.firstName || ''} ${s?.user?.lastName || ''}`.trim() || 'Candidate';
          const score = app.aiMatchScore ?? Math.min(96, Math.round(65 + (s?.cgpa || 7) * 3));

          return (
            <div key={app._id} className="flex flex-col justify-between rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">{name}</h3>
                    <p className="text-xs text-ink-500">{app.job?.title || 'Role Application'} · {s?.department || 'CSE'}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                    <Sparkles size={11} /> {score}% Match
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(s?.skills || []).slice(0, 4).map((sk) => (
                    <span key={sk} className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
                <span className="text-xs text-ink-400">CGPA: {Number(s?.cgpa || 0).toFixed(2)}</span>
                <select
                  value={app.status}
                  onChange={(e) => onStageChange?.(app._id, e.target.value)}
                  className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-semibold capitalize dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
