import { CalendarDays, Check, Circle, Trash2 } from 'lucide-react';

export default function MilestoneTimeline({
  milestones = [],
  canEdit = false,
  isManager = false,
  onAdvance,
  onDelete,
}) {
  return (
    <div className="mt-6 space-y-0">
      {milestones.map((milestone, index) => {
        const isDone = milestone.status === 'done';
        return (
          <article key={milestone._id} className="relative flex gap-4 pb-6 last:pb-0">
            {index !== milestones.length - 1 && <span className="absolute bottom-0 left-[17px] top-9 w-px bg-ink-100" />}
            <button
              type="button"
              onClick={() => canEdit && !isDone && onAdvance(milestone)}
              disabled={!canEdit || isDone}
              aria-label={`Milestone ${milestone.title}: ${milestone.status}`}
              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                isDone ? 'border-teal-200 bg-teal-50 text-teal-700' : milestone.status === 'in_progress' ? 'border-violet-200 bg-violet-50 text-violet-700' : 'border-ink-100 bg-paper text-ink-400'
              }`}
            >
              {isDone ? <Check size={16} /> : <Circle size={14} />}
            </button>
            <div className="min-w-0 flex-1 rounded-xl border border-ink-50 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-ink-900">{milestone.title}</h3>
                  {milestone.description && <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-500">{milestone.description}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${isDone ? 'bg-teal-50 text-teal-700' : 'bg-ink-50 text-ink-600'}`}>
                    {String(milestone.status).replaceAll('_', ' ')}
                  </span>
                  {isManager && <button type="button" onClick={() => onDelete(milestone)} aria-label={`Delete milestone ${milestone.title}`} className="rounded-lg p-1.5 text-ink-300 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button>}
                </div>
              </div>
              {milestone.dueDate && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-400"><CalendarDays size={13} /> Due {new Date(milestone.dueDate).toLocaleDateString()}</p>
              )}
            </div>
          </article>
        );
      })}
      {!milestones.length && (
        <div className="rounded-xl border border-dashed border-ink-100 py-12 text-center">
          <CalendarDays size={22} className="mx-auto text-ink-300" />
          <p className="mt-3 text-sm font-medium text-ink-800">No milestones planned</p>
          <p className="mt-1 text-xs text-ink-400">Break the project into clear delivery checkpoints.</p>
        </div>
      )}
    </div>
  );
}
