import { Calendar, Star, Sparkles, ArrowUpRight } from 'lucide-react';

export default function MentorCard({ mentor, matchScore, rationale, onView, onBook }) {
  const fullName =
    mentor?.name ||
    `${mentor?.user?.firstName || ''} ${mentor?.user?.lastName || ''}`.trim() ||
    'Industry Mentor';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">{fullName}</h3>
            <p className="text-xs text-ink-500">
              {mentor?.designation || 'Senior Mentor'} · {mentor?.experienceYears || 2}+ yrs exp
            </p>
          </div>
          {matchScore ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
              <Sparkles size={11} /> {matchScore}% Match
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              {Number(mentor?.rating || 0).toFixed(1)}
            </span>
          )}
        </div>

        {rationale && (
          <p className="mt-2 rounded-xl bg-primary-50/50 p-2.5 text-xs text-primary-800 dark:bg-primary-950/30 dark:text-primary-200">
            {rationale}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(mentor?.expertise || []).slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {mentor?.isAvailable !== false ? 'Available' : 'Busy'}
        </span>
        <div className="flex items-center gap-2">
          {onView && (
            <button
              type="button"
              onClick={() => onView(mentor)}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200"
            >
              Profile <ArrowUpRight size={12} />
            </button>
          )}
          {onBook && (
            <button
              type="button"
              onClick={() => onBook(mentor)}
              className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
            >
              <Calendar size={12} /> Book
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
