import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Generic table used across every module's list view. Pairs with the
 * backend's shared query-builder: `meta` is the { page, limit, total,
 * totalPages } shape returned by every paginated list endpoint.
 *
 * columns: [{ key, label, render?: (row) => node }]
 */
export default function DataTable({ columns, rows, meta, onPageChange, isLoading }) {
  return (
    <div className="rounded-card border border-ink-100 bg-paper overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-ink-50 text-left">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium text-ink-700">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {isLoading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-6 text-center text-ink-300">
                Loading…
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-6 text-center text-ink-300">
                No records found.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row._id || row.id} className="hover:bg-ink-50/60">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-ink-900">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {meta && (
        <div className="flex items-center justify-between border-t border-ink-100 px-4 py-3 text-sm text-ink-500">
          <span>
            Page {meta.page} of {meta.totalPages || 1} · {meta.total} total
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={meta.page <= 1}
              onClick={() => onPageChange(meta.page - 1)}
              className="rounded-card p-1 disabled:opacity-40 hover:bg-ink-50"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              disabled={meta.page >= meta.totalPages}
              onClick={() => onPageChange(meta.page + 1)}
              className="rounded-card p-1 disabled:opacity-40 hover:bg-ink-50"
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
