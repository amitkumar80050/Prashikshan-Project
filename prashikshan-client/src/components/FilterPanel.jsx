import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';

export default function FilterPanel({
  fields = [],
  values = {},
  onChange,
  onClear,
  open = false,
  onClose,
  title = 'Filters',
  className = '',
}) {
  const setField = (key, value) => onChange?.({ ...values, [key]: value });

  const activeCount = Object.values(values).filter(
    (v) => v !== '' && v !== null && v !== undefined
  ).length;

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden animate-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Filter drawer / sidebar */}
      <aside
        aria-label="Filter options"
        className={`fixed inset-y-0 right-0 z-50 w-80 max-w-[85vw] overflow-y-auto border-l border-ink-200 bg-white p-5 shadow-2xl transition-transform duration-200
          dark:border-ink-800 dark:bg-ink-900
          lg:static lg:z-auto lg:w-64 lg:translate-x-0 lg:border lg:shadow-none lg:rounded-xl ${
            open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
          } ${className}`}
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-primary-600 dark:text-primary-400" />
            <span className="font-display text-sm font-bold text-ink-900 dark:text-white">
              {title}
            </span>
            {activeCount > 0 && (
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-800 dark:bg-primary-950 dark:text-primary-300">
                {activeCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-primary-600 dark:text-ink-400 dark:hover:text-primary-400"
                title="Reset filters"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white lg:hidden"
              aria-label="Close filters"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Fields list */}
        <div className="space-y-4">
          {fields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                {field.label}
              </label>

              {field.type === 'select' && (
                <select
                  value={values[field.key] || ''}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                >
                  <option value="">Any</option>
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}

              {field.type === 'text' && (
                <input
                  type="text"
                  value={values[field.key] || ''}
                  onChange={(e) => setField(field.key, e.target.value)}
                  placeholder={field.placeholder || `Filter by ${field.label.toLowerCase()}…`}
                  className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900 placeholder:text-ink-400 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white dark:placeholder:text-ink-500"
                />
              )}

              {field.type === 'range' && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={values[`${field.key}Min`] || ''}
                    onChange={(e) => setField(`${field.key}Min`, e.target.value)}
                    placeholder={field.min ?? 'Min'}
                    className="w-full rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs text-ink-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                  <span className="text-ink-400">–</span>
                  <input
                    type="number"
                    value={values[`${field.key}Max`] || ''}
                    onChange={(e) => setField(`${field.key}Max`, e.target.value)}
                    placeholder={field.max ?? 'Max'}
                    className="w-full rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs text-ink-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}