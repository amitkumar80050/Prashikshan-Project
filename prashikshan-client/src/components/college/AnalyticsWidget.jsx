import { BarChart3 } from 'lucide-react';

export default function AnalyticsWidget({ title, dataMap = {}, emptyMessage = 'No analytics data yet.' }) {
  const entries = Object.entries(dataMap);
  const maxVal = Math.max(1, ...entries.map(([, val]) => Number(val) || 0));

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-white">
        <BarChart3 size={16} className="text-primary-600" /> {title}
      </h3>

      {entries.length === 0 ? (
        <p className="text-xs text-ink-400">{emptyMessage}</p>
      ) : (
        <div className="space-y-3">
          {entries.map(([label, rawVal]) => {
            const val = Number(rawVal) || 0;
            const widthPct = Math.round((val / maxVal) * 100);
            return (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-700 dark:text-ink-200">{label}</span>
                  <span className="font-semibold text-ink-900 dark:text-white">{val}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-500"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
