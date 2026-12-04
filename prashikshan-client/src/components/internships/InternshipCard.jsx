import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  Sparkles,
  IndianRupee,
} from 'lucide-react';

const MODE_LABELS = {
  onsite: 'On-site',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

export default function InternshipCard({
  internship,
  isSaved = false,
  onToggleSave,
  onCheckFit,
  fitResult,
  eligible = true,
}) {
  const mode = (internship.workMode || internship.mode || 'onsite').toLowerCase();
  const stipendAmount =
    typeof internship.stipend === 'object' ? internship.stipend?.amount : internship.stipend;
  const stipendText =
    stipendAmount > 0 ? `₹${Number(stipendAmount).toLocaleString()}/mo` : 'Unpaid / Academic Credit';
  const skills = internship.skillsRequired || internship.skills || [];

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary-600 dark:text-primary-400">
            <Briefcase size={14} />
            <span>{internship.company?.name || 'Partner Organization'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {eligible && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 size={10} /> Eligible
              </span>
            )}
            {onToggleSave && (
              <button
                type="button"
                aria-label={isSaved ? 'Remove bookmark' : 'Save internship'}
                onClick={() => onToggleSave(internship._id)}
                className={`rounded-full p-1.5 transition ${
                  isSaved
                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
                    : 'text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800'
                }`}
              >
                <Bookmark size={15} className={isSaved ? 'fill-current' : ''} />
              </button>
            )}
          </div>
        </div>

        <Link
          to={`/internships/${internship._id}`}
          className="mt-2 block text-base font-bold text-ink-900 hover:text-primary-600 dark:text-white"
        >
          {internship.title}
        </Link>

        <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-600 dark:text-ink-300">
          <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 dark:bg-ink-800">
            <MapPin size={11} /> {internship.location || 'India'} · {MODE_LABELS[mode] || mode}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-medium text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
            <IndianRupee size={11} /> {stipendText}
          </span>
          {internship.durationWeeks && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 dark:bg-ink-800">
              <Calendar size={11} /> {internship.durationWeeks} wks
            </span>
          )}
        </div>

        {skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((s) => (
              <span
                key={s}
                className="rounded-md border border-ink-200 px-2 py-0.5 text-[11px] text-ink-600 dark:border-ink-700 dark:text-ink-300"
              >
                {s}
              </span>
            ))}
          </div>
        )}

        {fitResult && (
          <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5 text-xs dark:border-indigo-900 dark:bg-indigo-950/30">
            <div className="flex items-center justify-between font-semibold text-indigo-700 dark:text-indigo-300">
              <span>AI Fit Score</span>
              <span>{fitResult.matchScore}%</span>
            </div>
            {fitResult.tips?.[0] && (
              <p className="mt-1 text-[11px] text-ink-600 dark:text-ink-300">{fitResult.tips[0]}</p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
        {onCheckFit ? (
          <button
            type="button"
            onClick={() => onCheckFit(internship._id)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <Sparkles size={13} /> Check AI Fit
          </button>
        ) : (
          <span />
        )}
        <Link
          to={`/internships/${internship._id}`}
          className="rounded-xl bg-ink-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-white dark:text-ink-900"
        >
          View &amp; Apply
        </Link>
      </div>
    </article>
  );
}
