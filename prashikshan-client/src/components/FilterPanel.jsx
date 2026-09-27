import { SlidersHorizontal, X } from 'lucide-react';

/**
 * Generic advanced-filter sidebar/drawer. `fields` describes the filter
 * schema declaratively so every list page (jobs, internships, courses,
 * candidates) can reuse this instead of hand-rolling filter UI each time.
 *
 * fields: [{ key, label, type: 'text'|'select'|'range', options?, min?, max? }]
 */
export default function FilterPanel({ fields, values, onChange, onClear, open, onClose }) {
  const setField = (key, value) => onChange({ ...values, [key]: value });

  const activeCount = Object.values(values).filter((v) => v !== '' && v != null).length;

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <div
        className={`fixed inset-y-0 right-0 z-40 w-72 overflow-y-auto border-l border-ink-100 bg-paper p-5 shadow-card transition-transform lg:static lg:z-auto lg:w-64 lg:translate-x-0 lg:border lg:shadow-none lg:rounded-card ${
          open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink-900">
            <SlidersHorizontal size={16} /> Filters {activeCount > 0 && `(${activeCount})`}
          </span>
          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <button type="button" onClick={onClear} className="text-xs text-ink-500 hover:underline">
                Clear
              </button>
            )}
            <button type="button" onClick={onClose} className="text-ink-300 hover:text-ink-900 lg:hidden">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-medium text-ink-500">{field.label}</label>
              {field.type === 'select' && (
                <select
                  value={values[field.key] || ''}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="w-full rounded-card border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-ink-500"
                >
                  <option value="">Any</option>
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}
              {field.type === 'text' && (
                <input
                  value={values[field.key] || ''}
                  onChange={(e) => setField(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-card border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-ink-500"
                />
              )}
              {field.type === 'range' && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={values[`${field.key}Min`] || ''}
                    onChange={(e) => setField(`${field.key}Min`, e.target.value)}
                    placeholder={field.min ?? 'Min'}
                    className="w-full rounded-card border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-ink-500"
                  />
                  <span className="text-ink-300">–</span>
                  <input
                    type="number"
                    value={values[`${field.key}Max`] || ''}
                    onChange={(e) => setField(`${field.key}Max`, e.target.value)}
                    placeholder={field.max ?? 'Max'}
                    className="w-full rounded-card border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-ink-500"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}