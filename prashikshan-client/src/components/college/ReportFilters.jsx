import { Download, Printer } from 'lucide-react';

export default function ReportFilters({
  filters = {},
  departments = [],
  onChange,
  onExportCsv,
  onPrintPdf,
}) {
  const update = (key, value) => onChange?.({ ...filters, [key]: value });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Academic Year"
          value={filters.academicYear || '2025-26'}
          onChange={(e) => update('academicYear', e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        >
          <option value="2025-26">AY 2025–26</option>
          <option value="2024-25">AY 2024–25</option>
          <option value="2026-27">AY 2026–27</option>
        </select>

        <select
          aria-label="Department Filter"
          value={filters.department || 'all'}
          onChange={(e) => update('department', e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Report Type"
          value={filters.type || 'all'}
          onChange={(e) => update('type', e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        >
          <option value="all">Placements &amp; Internships</option>
          <option value="placements">Full-time Placements</option>
          <option value="internships">Internships</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        {onExportCsv && (
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <Download size={13} /> Export CSV
          </button>
        )}
        {onPrintPdf && (
          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink-900 px-3 py-2 text-xs font-semibold text-white hover:bg-primary-600 dark:bg-white dark:text-ink-900"
          >
            <Printer size={13} /> Print / PDF
          </button>
        )}
      </div>
    </div>
  );
}
