import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Inbox,
  Loader2,
} from 'lucide-react';

export default function DataTable({
  columns = [],
  rows = [],
  meta,
  onPageChange,
  isLoading = false,
  sortKey,
  sortDirection,
  onSort,
  selectable = false,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  bulkActions,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no items to display at this time.',
  className = '',
}) {
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.includes(r._id || r.id));
  const isIndeterminate =
    selectedIds.length > 0 && !allSelected && rows.some((r) => selectedIds.includes(r._id || r.id));

  return (
    <div
      className={`relative rounded-xl border border-ink-200 bg-white shadow-card overflow-hidden dark:border-ink-800 dark:bg-ink-900 ${className}`}
    >
      {/* Bulk action bar */}
      {selectable && selectedIds.length > 0 && (
        <div className="flex items-center justify-between border-b border-primary-200 bg-primary-50 px-4 py-2 text-xs font-semibold text-primary-900 dark:border-primary-800 dark:bg-primary-950/80 dark:text-primary-200 animate-slide-down">
          <span>{selectedIds.length} items selected</span>
          {bulkActions && <div className="flex items-center gap-2">{bulkActions}</div>}
        </div>
      )}

      {/* Table responsive viewport with scroll hints */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="sticky top-0 z-10 border-b border-ink-200 bg-ink-50/90 text-ink-700 backdrop-blur-xs dark:border-ink-800 dark:bg-ink-800/90 dark:text-ink-200">
            <tr>
              {selectable && (
                <th scope="col" className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = isIndeterminate;
                    }}
                    onChange={(e) => onSelectAll?.(e.target.checked)}
                    aria-label="Select all rows"
                    className="h-4 w-4 rounded border-ink-300 text-primary-600 focus:ring-primary-500 dark:border-ink-600 dark:bg-ink-900"
                  />
                </th>
              )}

              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const canSort = Boolean(col.sortable || onSort);

                return (
                  <th
                    key={col.key}
                    scope="col"
                    onClick={canSort ? () => onSort?.(col.key) : undefined}
                    className={`px-4 py-3 font-semibold uppercase tracking-wider text-[11px] select-none ${
                      canSort ? 'cursor-pointer hover:text-ink-950 dark:hover:text-white' : ''
                    } ${col.headerClassName || ''}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.label}</span>
                      {canSort && (
                        <span className="text-ink-400">
                          {isSorted ? (
                            sortDirection === 'asc' ? (
                              <ArrowUp size={13} className="text-primary-600 dark:text-primary-400" />
                            ) : (
                              <ArrowDown size={13} className="text-primary-600 dark:text-primary-400" />
                            )
                          ) : (
                            <ArrowUpDown size={13} className="opacity-60" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-ink-100 dark:divide-ink-800/70">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-12 text-center text-ink-500 dark:text-ink-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 size={24} className="animate-spin text-primary-600 dark:text-primary-400" />
                    <span className="text-xs font-medium">Loading data…</span>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-12 text-center text-ink-500 dark:text-ink-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Inbox size={28} className="text-ink-300 dark:text-ink-600" />
                    <p className="font-semibold text-ink-800 dark:text-ink-200">{emptyTitle}</p>
                    <p className="text-xs text-ink-400 dark:text-ink-500">{emptyDescription}</p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const rowId = row._id || row.id || idx;
                const isSelected = selectedIds.includes(rowId);

                return (
                  <tr
                    key={rowId}
                    className={`transition-colors duration-150 ${
                      isSelected
                        ? 'bg-primary-50/40 dark:bg-primary-950/30'
                        : 'hover:bg-ink-50/70 dark:hover:bg-ink-800/40'
                    }`}
                  >
                    {selectable && (
                      <td className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => onSelectRow?.(rowId, e.target.checked)}
                          aria-label={`Select row ${idx + 1}`}
                          className="h-4 w-4 rounded border-ink-300 text-primary-600 focus:ring-primary-500 dark:border-ink-600 dark:bg-ink-900"
                        />
                      </td>
                    )}

                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3 text-ink-800 dark:text-ink-200 ${col.cellClassName || ''}`}
                      >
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

      {/* Pagination Footer */}
      {meta && (
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-ink-200 bg-white px-4 py-3 text-xs text-ink-500 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-400 gap-2">
          <span>
            Page <strong className="font-semibold text-ink-900 dark:text-white">{meta.page || 1}</strong> of{' '}
            <strong className="font-semibold text-ink-900 dark:text-white">{meta.totalPages || 1}</strong> ·{' '}
            <strong className="font-semibold text-ink-900 dark:text-white">{meta.total || rows.length}</strong> total records
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={Number(meta.page) <= 1 || isLoading}
              onClick={() => onPageChange?.(Number(meta.page) - 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-700 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40 disabled:pointer-events-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              disabled={Number(meta.page) >= Number(meta.totalPages || 1) || isLoading}
              onClick={() => onPageChange?.(Number(meta.page) + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-700 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40 disabled:pointer-events-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
