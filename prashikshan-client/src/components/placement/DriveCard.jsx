import { Building2, CalendarDays, MapPin, ArrowUpRight, Users } from 'lucide-react';

const STATUS_BADGES = {
  live: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  upcoming: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  draft: 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300',
  closed: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
};

export default function DriveCard({ drive, selected = false, onSelect, onOpen }) {
  const companiesCount = drive.metrics?.companyCount ?? drive.attachedCompanies?.length ?? 0;
  const applicantsCount = drive.metrics?.totalApplications ?? 0;
  const offersCount = drive.metrics?.offers ?? 0;
  const dateLabel = drive.driveDate
    ? new Date(drive.driveDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Dates TBD';

  return (
    <div
      onClick={() => onSelect?.(drive)}
      className={`group relative flex flex-col justify-between rounded-2xl border p-5 transition-all cursor-pointer ${
        selected
          ? 'border-primary-500 bg-primary-50/40 shadow-md dark:border-primary-500 dark:bg-primary-950/20'
          : 'border-ink-200/80 bg-white shadow-sm hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${STATUS_BADGES[drive.status] || STATUS_BADGES.upcoming}`}>
            {drive.status || 'upcoming'}
          </span>
          <span className="text-xs font-medium text-ink-400">{drive.academicYear || '2026-27'}</span>
        </div>

        <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">
          {drive.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={13} /> {dateLabel}
          </span>
          <span className="inline-flex items-center gap-1 capitalize">
            <MapPin size={13} /> {drive.mode || 'hybrid'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Building2 size={13} /> {companiesCount} {companiesCount === 1 ? 'company' : 'companies'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-ink-400">Applied </span>
            <span className="font-bold text-ink-900 dark:text-white">{applicantsCount}</span>
          </div>
          <div>
            <span className="text-ink-400">Offers </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{offersCount}</span>
          </div>
        </div>
        {onOpen && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(drive);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-ink-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-white dark:text-ink-900 dark:hover:bg-primary-400"
          >
            Manage <ArrowUpRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
