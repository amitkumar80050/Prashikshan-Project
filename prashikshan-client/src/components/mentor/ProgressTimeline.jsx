import { CalendarCheck2, CheckCircle2, MessageSquareText } from 'lucide-react';

export default function ProgressTimeline({ timeline = [] }) {
  if (timeline.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-xs text-ink-400 dark:border-ink-800">
        No mentorship milestones recorded yet.
      </div>
    );
  }

  return (
    <ol className="relative space-y-4 border-l-2 border-primary-200 pl-5 dark:border-primary-900">
      {timeline.map((item) => {
        const Icon =
          item.type === 'session'
            ? CalendarCheck2
            : item.type === 'assignment'
              ? CheckCircle2
              : MessageSquareText;

        return (
          <li key={item.id} className="relative">
            <span className="absolute -left-[29px] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-white">
              <Icon size={11} />
            </span>
            <div className="rounded-xl border border-ink-100 bg-ink-50/50 p-3.5 dark:border-ink-800 dark:bg-ink-800/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-ink-900 dark:text-white">{item.title}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold capitalize text-ink-600 dark:bg-ink-900 dark:text-ink-300">
                  {item.status}
                </span>
              </div>
              {item.detail && <p className="mt-1 text-xs text-ink-500">{item.detail}</p>}
              {item.date && (
                <p className="mt-1.5 text-[10px] text-ink-400">
                  {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
