import { Filter, Search, X } from 'lucide-react';

export default function FilterBar({ filters, onChange, onReset }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });
  const hasActive =
    filters.search ||
    filters.workMode ||
    filters.location ||
    filters.minStipend ||
    filters.eligibleOnly;

  return (
    <div className="space-y-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={filters.search || ''}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Search role, company, or skill…"
            className="w-full rounded-xl border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <select
          aria-label="Work Mode"
          value={filters.workMode || ''}
          onChange={(e) => update('workMode', e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        >
          <option value="">All Work Modes</option>
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
          <option value="onsite">On-site</option>
        </select>

        <input
          type="text"
          value={filters.location || ''}
          onChange={(e) => update('location', e.target.value)}
          placeholder="City / Location"
          className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />

        <input
          type="number"
          min="0"
          value={filters.minStipend || ''}
          onChange={(e) => update('minStipend', e.target.value)}
          placeholder="Min Stipend (₹)"
          className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-700 dark:text-ink-300">
          <input
            type="checkbox"
            checked={Boolean(filters.eligibleOnly)}
            onChange={(e) => update('eligibleOnly', e.target.checked)}
            className="rounded border-ink-300 text-primary-600"
          />
          <Filter size={13} className="text-emerald-600" /> Eligible for Me only
        </label>

        {hasActive && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
          >
            <X size={13} /> Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
