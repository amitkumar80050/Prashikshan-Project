import { Edit3, Globe, MapPin, School, ShieldCheck } from 'lucide-react';

export default function InstitutionCard({ college = {}, onEdit }) {
  const locationText = [college.address?.city, college.address?.state, college.address?.country]
    .filter(Boolean)
    .join(', ');

  const accreditationLabel =
    typeof college.accreditation === 'string'
      ? college.accreditation
      : college.accreditation && typeof college.accreditation === 'object'
        ? [
            college.accreditation.naacGrade && `NAAC ${college.accreditation.naacGrade}`,
            college.accreditation.nbaAccredited && 'NBA Accredited',
            college.accreditation.nirfRank && `NIRF #${college.accreditation.nirfRank}`,
          ]
            .filter(Boolean)
            .join(' · ')
        : '';

  return (
    <div className="rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-indigo-50/60 p-5 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-indigo-950/20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
            <School size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                {college.name || 'Institution Profile'}
              </h2>
              {college.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <ShieldCheck size={12} /> Verified Institution
                </span>
              )}
              {college.code && (
                <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                  {college.code}
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500 dark:text-ink-400">
              {locationText && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} /> {locationText}
                </span>
              )}
              {college.website && (
                <a
                  href={college.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary-600 hover:underline"
                >
                  <Globe size={12} /> {college.website}
                </a>
              )}
              {accreditationLabel && (
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  Accreditation: {accreditationLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <Edit3 size={13} /> Edit Profile
          </button>
        )}
      </div>
    </div>
  );
}
