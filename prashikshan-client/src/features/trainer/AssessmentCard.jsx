import { Lock } from 'lucide-react';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';

export default function AssessmentCard({ assessment, onViewSubmissions }) {
  const isLocked = Boolean(
    assessment.isLocked ||
      assessment.status === 'closed' ||
      (assessment.endDate && new Date(assessment.endDate) < new Date())
  );

  return (
    <article className="flex flex-col justify-between gap-3 rounded-card border border-ink-100 bg-paper p-4 shadow-card sm:flex-row sm:items-center dark:border-ink-800 dark:bg-ink-900">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium text-ink-900 dark:text-white">{assessment.title}</p>
          <StatusBadge status={assessment.status} />
          {isLocked && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              <Lock size={11} /> Window Locked
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-500">
          {assessment.questions?.length || 0} question(s) · passing score {assessment.passingScore}%
        </p>
        {isLocked && (
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
            {assessment.lockReason || 'Grading window is locked; edits and score modifications are disabled.'}
          </p>
        )}
      </div>
      <Button variant="outline" onClick={() => onViewSubmissions(assessment._id)}>
        View submissions
      </Button>
    </article>
  );
}
