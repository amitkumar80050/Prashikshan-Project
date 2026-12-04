import { useMemo, useState } from 'react';
import { ArrowUpDown, CheckSquare, Square } from 'lucide-react';

export default function CandidateTable({
  rows = [],
  selectedIds = [],
  onToggleSelect,
  onToggleAll,
  renderActions,
  emptyMessage = 'No candidates found.',
}) {
  const [sortBy, setSortBy] = useState('cgpa');
  const [sortDir, setSortDir] = useState('desc');

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      const va = sortBy === 'cgpa' ? Number(a.cgpa || 0) : String(a[sortBy] || '').toLowerCase();
      const vb = sortBy === 'cgpa' ? Number(b.cgpa || 0) : String(b[sortBy] || '').toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, sortBy, sortDir]);

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const allSelected = rows.length > 0 && selectedIds.length === rows.length;

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-100 bg-ink-50/70 text-xs font-semibold uppercase tracking-wider text-ink-500 dark:border-ink-800 dark:bg-ink-800/50">
            <tr>
              {onToggleSelect && (
                <th className="w-10 px-4 py-3">
                  <button type="button" onClick={onToggleAll} aria-label="Select all rows" className="text-ink-500 hover:text-primary-600">
                    {allSelected ? <CheckSquare size={16} className="text-primary-600" /> : <Square size={16} />}
                  </button>
                </th>
              )}
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-white">
                  Student <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('department')} className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-white">
                  Branch <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('cgpa')} className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-white">
                  CGPA <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-4 py-3">Status / Reasons</th>
              {renderActions && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-400">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sorted.map((row) => {
                const id = row._id || row.studentId;
                const isSelected = selectedIds.includes(id);
                return (
                  <tr key={id} className={`transition hover:bg-ink-50/60 dark:hover:bg-ink-800/40 ${isSelected ? 'bg-primary-50/30 dark:bg-primary-950/20' : ''}`}>
                    {onToggleSelect && (
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => onToggleSelect(id)} className="text-ink-500 hover:text-primary-600">
                          {isSelected ? <CheckSquare size={16} className="text-primary-600" /> : <Square size={16} />}
                        </button>
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink-900 dark:text-white">{row.name}</p>
                      <p className="text-xs text-ink-400">{row.enrollmentNumber || row.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-ink-700 dark:text-ink-300">{row.department || 'General'}</td>
                    <td className="px-4 py-3 font-semibold text-ink-900 dark:text-white">{Number(row.cgpa || 0).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${row.badgeClass || 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300'}`}>
                        {row.statusLabel}
                      </span>
                      {row.subtext && <p className="mt-1 text-xs text-ink-500">{row.subtext}</p>}
                    </td>
                    {renderActions && <td className="px-4 py-3 text-right">{renderActions(row)}</td>}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
