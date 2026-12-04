import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import StatusBadge from '../StatusBadge';

export default function StudentTable({
  students = [],
  onSelectStudent,
  pageSize = 8,
}) {
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'department' | 'cgpa' | 'status'
  const [sortDir, setSortDir] = useState('asc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    return [...students].sort((a, b) => {
      let va;
      let vb;
      if (sortBy === 'cgpa') {
        va = Number(a.cgpa || 0);
        vb = Number(b.cgpa || 0);
      } else if (sortBy === 'department') {
        va = (a.department || '').toLowerCase();
        vb = (b.department || '').toLowerCase();
      } else if (sortBy === 'status') {
        va = (a.placementStatus || 'unplaced').toLowerCase();
        vb = (b.placementStatus || 'unplaced').toLowerCase();
      } else {
        va = `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.trim().toLowerCase();
        vb = `${b.user?.firstName || ''} ${b.user?.lastName || ''}`.trim().toLowerCase();
      }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [students, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-3">
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-primary-50 px-3.5 py-2 text-xs font-medium text-primary-700 dark:bg-primary-950/30 dark:text-primary-300">
          <span>{selectedIds.length} student(s) selected</span>
          <button type="button" onClick={() => setSelectedIds([])} className="underline">
            Clear selection
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900">
        <table className="min-w-full divide-y divide-ink-100 text-left text-xs dark:divide-ink-800">
          <thead className="bg-ink-50/70 uppercase tracking-wider text-ink-500 dark:bg-ink-950/50">
            <tr>
              <th className="px-3 py-3 w-8">
                <input
                  type="checkbox"
                  aria-label="Select all on page"
                  checked={paginated.length > 0 && paginated.every((s) => selectedIds.includes(s._id))}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? paginated.map((s) => s._id) : [])
                  }
                />
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 font-semibold">
                  Student <ArrowUpDown size={11} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('department')} className="inline-flex items-center gap-1 font-semibold">
                  Department <ArrowUpDown size={11} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('cgpa')} className="inline-flex items-center gap-1 font-semibold">
                  CGPA <ArrowUpDown size={11} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 font-semibold">
                  Placement Status <ArrowUpDown size={11} />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
            {paginated.map((st) => {
              const name = `${st.user?.firstName || ''} ${st.user?.lastName || ''}`.trim() || 'Student';
              return (
                <tr key={st._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-800/40">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${name}`}
                      checked={selectedIds.includes(st._id)}
                      onChange={() => toggleSelect(st._id)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink-900 dark:text-white">{name}</p>
                    <p className="text-[11px] text-ink-400">{st.enrollmentNumber || st.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-600 dark:text-ink-300">{st.department || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-ink-800 dark:text-ink-200">{st.cgpa ?? '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={st.placementStatus || 'unplaced'} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectStudent?.(st)}
                      className="inline-flex items-center gap-1 font-semibold text-primary-600 hover:underline"
                    >
                      <Eye size={13} /> Inspect
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-ink-500">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1 disabled:opacity-40"
            >
              <ChevronLeft size={12} /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1 disabled:opacity-40"
            >
              Next <ChevronRight size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
