import { ArrowRight, Sparkles } from 'lucide-react';

const BOARD_COLUMNS = [
  { id: 'applied', label: 'Applied' },
  { id: 'under_review', label: 'Screening' },
  { id: 'shortlisted', label: 'Shortlisted' },
  { id: 'interview_scheduled', label: 'Interviews' },
  { id: 'selected', label: 'Selected / Offer' },
];

export default function KanbanBoard({
  applications = [],
  onSelectCandidate,
  onAdvanceStage,
  nextStagesMap = {},
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {BOARD_COLUMNS.map((col) => {
        const items = applications.filter((a) =>
          col.id === 'selected'
            ? ['selected', 'offered', 'offer_accepted', 'joining', 'placed'].includes(a.status)
            : a.status === col.id
        );
        return (
          <div key={col.id} className="rounded-2xl border border-ink-100 bg-ink-50/70 p-3 dark:border-ink-800 dark:bg-ink-950/40">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-ink-700 dark:text-ink-200">
              <span>{col.label}</span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-ink-500 dark:bg-ink-800">
                {items.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink-200 p-4 text-center text-[11px] text-ink-400 dark:border-ink-800">
                  Empty
                </p>
              ) : (
                items.map((app) => {
                  const user = app.studentId?.user;
                  const name = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Candidate';
                  const nextOpts = nextStagesMap[app.status] || [];
                  return (
                    <div
                      key={app._id}
                      onClick={() => onSelectCandidate?.(app._id)}
                      className="cursor-pointer rounded-xl border border-ink-100 bg-white p-3 shadow-xs transition hover:border-primary-300 dark:border-ink-800 dark:bg-ink-900"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-ink-900 dark:text-white">{name}</p>
                        {app.aiRankScore !== undefined && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            <Sparkles size={10} /> {app.aiRankScore}%
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-ink-500 truncate">
                        {(app.studentId?.skills || [])
                          .slice(0, 3)
                          .map((s) => (typeof s === 'string' ? s : s.name))
                          .join(' · ') || 'Profile attached'}
                      </p>

                      {nextOpts.length > 0 && onAdvanceStage && (
                        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-ink-100 pt-2 dark:border-ink-800" onClick={(e) => e.stopPropagation()}>
                          {nextOpts.map(([nextStatus, label]) => (
                            <button
                              key={nextStatus}
                              type="button"
                              onClick={() => onAdvanceStage(app._id, nextStatus)}
                              className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2 py-1 text-[10px] font-semibold text-primary-700 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-300"
                            >
                              {label} <ArrowRight size={10} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
