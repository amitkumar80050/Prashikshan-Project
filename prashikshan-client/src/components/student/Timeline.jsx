import { Calendar, CheckCircle2, Clock, ExternalLink } from 'lucide-react';

/**
 * Vertical chronological sequence renderer for mentor sessions,
 * application status transitions, education history, and experience milestones.
 */
export default function Timeline({
  items = [],
  variant = 'default', // 'default' | 'compact'
  emptyMessage = 'No timeline entries yet.',
}) {
  if (!items || items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-400 dark:border-ink-800">
        {emptyMessage}
      </div>
    );
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-ink-200 pl-5 dark:border-ink-800">
      {items.map((item, idx) => (
        <li key={item.id || idx} className="relative">
          <span
            className={`absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white dark:border-ink-900 ${
              item.status === 'completed'
                ? 'bg-emerald-500 text-white'
                : item.status === 'active'
                  ? 'bg-primary-600 text-white'
                  : 'bg-ink-300 dark:bg-ink-600'
            }`}
          >
            {item.status === 'completed' && <CheckCircle2 size={10} />}
          </span>

          <div
            className={`rounded-xl border border-ink-100 bg-white transition hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900 ${
              variant === 'compact' ? 'p-3' : 'p-4 shadow-xs'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-ink-900 dark:text-white">{item.title}</h4>
                {item.subtitle && (
                  <p className="mt-0.5 text-xs font-medium text-primary-600 dark:text-primary-400">
                    {item.subtitle}
                  </p>
                )}
              </div>
              {item.date && (
                <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                  <Calendar size={11} /> {item.date}
                </span>
              )}
            </div>

            {item.description && (
              <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300 whitespace-pre-line">
                {item.description}
              </p>
            )}

            {(item.meta || item.actionUrl || item.actions) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 pt-2.5 text-xs dark:border-ink-800">
                {item.meta ? (
                  <span className="inline-flex items-center gap-1 text-ink-400">
                    <Clock size={12} /> {item.meta}
                  </span>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-3">
                  {item.actionUrl && (
                    <a
                      href={item.actionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-primary-600 hover:underline dark:text-primary-400"
                    >
                      {item.actionLabel || 'Join / Open'} <ExternalLink size={12} />
                    </a>
                  )}
                  {item.actions}
                </div>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
