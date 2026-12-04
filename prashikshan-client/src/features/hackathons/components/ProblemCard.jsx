import { CheckCircle2, FileText, ExternalLink, Sparkles } from 'lucide-react';
import Button from '../../../components/Button';

const DIFFICULTY_STYLES = {
  beginner: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  intermediate: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  advanced: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
};

export default function ProblemCard({
  problem,
  isSelected = false,
  onSelect,
  canSelect = false,
  isSelecting = false,
}) {
  if (!problem) return null;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
        isSelected
          ? 'border-accent-500 bg-accent-50/20 ring-2 ring-accent-500/30 dark:border-accent-400 dark:bg-accent-950/20'
          : 'border-ink-100 bg-paper hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900'
      }`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-900/30 dark:text-violet-300">
            <Sparkles size={12} /> {problem.track}
          </span>

          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
              DIFFICULTY_STYLES[problem.difficulty] || DIFFICULTY_STYLES.intermediate
            }`}
          >
            {problem.difficulty}
          </span>
        </div>

        {/* Title */}
        <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
          {problem.title}
        </h3>

        {/* Description */}
        <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">
          {problem.description}
        </p>

        {/* Expected Deliverables */}
        {problem.expectedDeliverables && problem.expectedDeliverables.length > 0 && (
          <div className="mt-4 border-t border-ink-100 pt-3 dark:border-ink-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 mb-1.5">
              Deliverables
            </p>
            <div className="flex flex-wrap gap-1.5">
              {problem.expectedDeliverables.map((item, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
        <span className="text-[11px] text-ink-400">
          {problem.selectedCount || 0} teams working on this
        </span>

        {isSelected ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400">
            <CheckCircle2 size={14} /> Selected Track
          </span>
        ) : canSelect ? (
          <Button
            variant="accent"
            size="sm"
            disabled={isSelecting}
            onClick={() => onSelect && onSelect(problem._id)}
            className="text-xs"
          >
            {isSelecting ? 'Selecting...' : 'Select Problem'}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
