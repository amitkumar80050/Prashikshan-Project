import { CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function MatchScoreCard({ explanation }) {
  if (!explanation) return null;

  const pct = explanation.matchPercentage ?? 0;
  const matching = explanation.matchingSkills || [];
  const missing = explanation.missingSkills || [];

  return (
    <div className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/20">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            <Sparkles size={13} /> Explainable AI Fit Score
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ink-900 dark:text-white">{pct}%</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-indigo-700 shadow-xs dark:bg-ink-900 dark:text-indigo-300">
          Fairness-Audited (No PII)
        </span>
      </div>

      {explanation.explanationSummary && (
        <p className="text-xs leading-relaxed text-ink-700 dark:text-ink-200">
          {explanation.explanationSummary}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-3 dark:bg-ink-900">
          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <CheckCircle2 size={12} /> Matching Skills ({matching.length})
          </p>
          <div className="flex flex-wrap gap-1">
            {matching.length === 0 ? (
              <span className="text-[11px] text-ink-400">None directly matched</span>
            ) : (
              matching.map((s) => (
                <span key={s} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {s}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white p-3 dark:bg-ink-900">
          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-amber-600">
            <AlertCircle size={12} /> Missing Skills ({missing.length})
          </p>
          <div className="flex flex-wrap gap-1">
            {missing.length === 0 ? (
              <span className="text-[11px] text-ink-400">No critical gaps</span>
            ) : (
              missing.map((s) => (
                <span key={s} className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                  {s}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {explanation.interviewFocus?.length > 0 && (
        <div className="rounded-xl bg-white p-3 dark:bg-ink-900">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Recommended Interview Focus
          </p>
          <ul className="list-inside list-disc space-y-0.5 text-xs text-ink-700 dark:text-ink-300">
            {explanation.interviewFocus.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
