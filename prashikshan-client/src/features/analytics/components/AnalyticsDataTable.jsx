import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AnalyticsDataTable({
  title = 'Detailed Metrics Table',
  subtitle = '',
  columns = [],
  rows = [],
  pageSize = 5,
  searchPlaceholder = 'Filter records...',
  className = '',
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  // Filter rows based on search
  const filteredRows = useMemo(() => {
    if (!search.trim()) return rows;
    const query = search.toLowerCase();
    return rows.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(query);
      })
    );
  }, [rows, columns, search]);

  // Sort rows
  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    return [...filteredRows].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === bVal) return 0;
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortAsc ? aVal - bVal : bVal - aVal;
      }
      return sortAsc
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [filteredRows, sortKey, sortAsc]);

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, page, pageSize]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-ink-100 bg-white shadow-xs dark:border-ink-800 dark:bg-ink-900 overflow-hidden ${className}`}
    >
      {/* Header with Title and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-ink-100 dark:border-ink-800">
        <div>
          <h3 className="font-semibold text-sm text-ink-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="relative w-full sm:w-60">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-ink-200 bg-white pl-8 pr-3 py-1.5 text-xs text-ink-800 placeholder:text-ink-400 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ink-50/70 dark:bg-ink-800/40 text-ink-500 dark:text-ink-400 font-semibold uppercase tracking-wider text-[10px]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => (col.sortable !== false ? handleSort(col.key) : null)}
                  className={`px-4 py-3 ${
                    col.sortable !== false
                      ? 'cursor-pointer select-none hover:text-ink-900 dark:hover:text-white'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.label}</span>
                    {col.sortable !== false && (
                      <ArrowUpDown
                        size={10}
                        className={sortKey === col.key ? 'text-primary-600' : 'text-ink-300'}
                      />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-ink-400 text-xs">
                  No records match current filters.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, idx) => (
                <tr
                  key={row._id || row.id || idx}
                  className="hover:bg-ink-50/50 dark:hover:bg-ink-800/30 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-ink-700 dark:text-ink-300">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {sortedRows.length > pageSize && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-ink-100 dark:border-ink-800 text-xs text-ink-500">
          <span>
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, sortedRows.length)} of {sortedRows.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 hover:bg-ink-50 disabled:opacity-40 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 font-medium text-ink-700 dark:text-ink-200">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 hover:bg-ink-50 disabled:opacity-40 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
