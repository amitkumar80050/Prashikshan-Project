import { Award, Briefcase, GraduationCap } from 'lucide-react';

export default function EvidenceList({ explanation }) {
  if (!explanation) return null;

  const snippets = explanation.evidenceSnippets || [];
  const edu = explanation.educationRelevance;
  const exp = explanation.experienceRelevance;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {edu && (
          <div className="rounded-xl border border-ink-100 bg-white p-3 text-xs dark:border-ink-800 dark:bg-ink-900">
            <p className="flex items-center gap-1.5 font-semibold text-ink-900 dark:text-white">
              <GraduationCap size={14} className="text-primary-600" /> Education Relevance ({edu.score}%)
            </p>
            <p className="mt-1 text-ink-600 dark:text-ink-300">{edu.notes}</p>
          </div>
        )}
        {exp && (
          <div className="rounded-xl border border-ink-100 bg-white p-3 text-xs dark:border-ink-800 dark:bg-ink-900">
            <p className="flex items-center gap-1.5 font-semibold text-ink-900 dark:text-white">
              <Briefcase size={14} className="text-teal-600" /> Experience Relevance ({exp.score}%)
            </p>
            {(exp.highlights || []).length > 0 ? (
              <ul className="mt-1 list-inside list-disc text-ink-600 dark:text-ink-300">
                {exp.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-ink-400">Entry-level / project-based profile</p>
            )}
          </div>
        )}
      </div>

      {snippets.length > 0 && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
            <Award size={13} /> Verbatim Profile &amp; Resume Evidence
          </p>
          {snippets.map((item, i) => (
            <div key={i} className="rounded-xl border border-ink-100 bg-ink-50/70 p-3 text-xs dark:border-ink-800 dark:bg-ink-950/40">
              <p className="font-semibold text-ink-900 dark:text-white">{item.criterion}</p>
              <p className="mt-0.5 italic text-ink-600 dark:text-ink-300">&ldquo;{item.sourceQuote}&rdquo;</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
