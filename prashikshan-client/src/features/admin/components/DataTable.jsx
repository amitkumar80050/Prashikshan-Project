import { ChevronLeft, ChevronRight, CheckSquare, Square } from 'lucide-react';

/**
 * Reusable DataTable for Super Admin plane
 * Supports:
 * - selectable rows (for bulk actions)
 * - customizable columns
 * - pagination
 * - loading skeleton & empty states
 */
export default function DataTable({
  columns = [],
  rows = [],
  meta,
  onPageChange,
  isLoading = false,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  idKey = '_id',
  emptyMessage = 'No records found matching criteria.',
}) {
  const allSelected =
    rows.length > 0 && rows.every((row) => selectedIds.includes(row[idKey] || row.id));
  const isSelectable = typeof onSelectRow === 'function';

  return (
    <div className="overflow-hidden rounded-card border border-ink-100 bg-white shadow-card dark:border-ink-800 dark:bg-ink-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-100 bg-ink-50/80 text-xs font-semibold uppercase text-ink-600 dark:border-ink-800 dark:bg-ink-800/80 dark:text-ink-300">
            <tr>
              {isSelectable && (
                <th className="w-10 px-4 py-3">
                  <button
                    type="button"
                    onClick={onSelectAll}
                    className="text-ink-500 hover:text-ink-800 dark:hover:text-ink-200"
                    title={allSelected ? 'Deselect all' : 'Select all'}
                  >
                    {allSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                  </button>
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length + (isSelectable ? 1 : 0)}
                  className="px-4 py-10 text-center text-sm text-ink-400 dark:text-ink-500"
                >
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
                    <span>Loading platform data...</span>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (isSelectable ? 1 : 0)}
                  className="px-4 py-10 text-center text-sm text-ink-400 dark:text-ink-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const rowId = row[idKey] || row.id;
                const isSelected = selectedIds.includes(rowId);

                return (
                  <tr
                    key={rowId}
                    className={`transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/50 ${
                      isSelected ? 'bg-accent-50/40 dark:bg-accent-950/20' : ''
                    }`}
                  >
                    {isSelectable && (
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onSelectRow(rowId)}
                          className="text-ink-500 hover:text-ink-800 dark:hover:text-ink-200"
                        >
                          {isSelected ? (
                            <CheckSquare size={16} className="text-accent-600" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3 text-ink-800 dark:text-ink-200 ${col.cellClassName || ''}`}>
                        {col.render ? col.render(row) : row[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-100 bg-ink-50/30 px-4 py-3 text-xs text-ink-600 sm:flex-row dark:border-ink-800 dark:bg-ink-800/30 dark:text-ink-400">
          <div>
            Showing page <span className="font-semibold text-ink-900 dark:text-white">{meta.page}</span> of{' '}
            <span className="font-semibold text-ink-900 dark:text-white">{meta.totalPages || 1}</span> (
            <span className="font-semibold text-ink-900 dark:text-white">{meta.total || rows.length}</span> total records)
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.page <= 1}
              onClick={() => onPageChange(meta.page - 1)}
              className="inline-flex items-center gap-1 rounded-card border border-ink-200 bg-white px-2.5 py-1 font-medium transition hover:bg-ink-100 disabled:opacity-40 dark:border-ink-700 dark:bg-ink-800 dark:hover:bg-ink-700"
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={meta.page >= (meta.totalPages || 1)}
              onClick={() => onPageChange(meta.page + 1)}
              className="inline-flex items-center gap-1 rounded-card border border-ink-200 bg-white px-2.5 py-1 font-medium transition hover:bg-ink-100 disabled:opacity-40 dark:border-ink-700 dark:bg-ink-800 dark:hover:bg-ink-700"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
