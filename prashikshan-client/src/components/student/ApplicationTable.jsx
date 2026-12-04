import { useMemo, useState } from 'react';
import { ArrowUpDown, Briefcase, ChevronLeft, ChevronRight, Eye, Search } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { SkeletonTable } from '../ui/Skeleton';

/**
 * Structured application data table featuring column sorting, status filtering,
 * search, pagination, empty-state guidance, and row detail inspection.
 */
export default function ApplicationTable({
  applications = [],
  statusFilter = 'all',
  onSelectRow,
  onWithdraw,
  isLoading = false,
  pageSize = 6,
}) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'role' | 'company' | 'date' | 'status'
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      const role = (app.internship?.title || app.job?.title || app.title || '').toLowerCase();
      const company = (
        app.company?.name ||
        app.internship?.company?.name ||
        app.job?.company?.name ||
        ''
      ).toLowerCase();
      return role.includes(q) || company.includes(q);
    });

    const sorted = [...list].sort((a, b) => {
      let valA;
      let valB;
      if (sortBy === 'role') {
        valA = (a.internship?.title || a.job?.title || a.title || '').toLowerCase();
        valB = (b.internship?.title || b.job?.title || b.title || '').toLowerCase();
      } else if (sortBy === 'company') {
        valA = (a.company?.name || a.internship?.company?.name || '').toLowerCase();
        valB = (b.company?.name || b.internship?.company?.name || '').toLowerCase();
      } else if (sortBy === 'status') {
        valA = (a.status || '').toLowerCase();
        valB = (b.status || '').toLowerCase();
      } else {
        valA = new Date(a.appliedAt || a.createdAt || 0).getTime();
        valB = new Date(b.appliedAt || b.createdAt || 0).getTime();
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [applications, statusFilter, search, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredAndSorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir('asc');
    }
  };

  if (isLoading) return <SkeletonTable rows={5} cols={5} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search role or company…"
            className="w-full rounded-xl border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          />
        </div>
        <span className="text-xs text-ink-500 dark:text-ink-400">
          Showing {filteredAndSorted.length} application{filteredAndSorted.length === 1 ? '' : 's'}
        </span>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white/70 p-8 text-center dark:border-ink-800 dark:bg-ink-900/50">
          <Briefcase size={28} className="mx-auto text-ink-400" />
          <p className="mt-2 text-sm font-semibold text-ink-800 dark:text-ink-200">
            No matching applications found
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Try clearing your search or status filter, or explore new internships and jobs.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <table className="min-w-full divide-y divide-ink-100 text-left text-sm dark:divide-ink-800">
            <thead className="bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500 dark:bg-ink-950/60 dark:text-ink-400">
              <tr>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => toggleSort('role')} className="inline-flex items-center gap-1 font-semibold hover:text-ink-900 dark:hover:text-white">
                    Role <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => toggleSort('company')} className="inline-flex items-center gap-1 font-semibold hover:text-ink-900 dark:hover:text-white">
                    Organization <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => toggleSort('date')} className="inline-flex items-center gap-1 font-semibold hover:text-ink-900 dark:hover:text-white">
                    Submitted <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 font-semibold hover:text-ink-900 dark:hover:text-white">
                    Stage <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {paginated.map((app) => {
                const roleTitle = app.internship?.title || app.job?.title || app.title || 'Opportunity';
                const companyName =
                  app.company?.name || app.internship?.company?.name || app.job?.company?.name || 'Organization';
                const appliedDate = app.appliedAt || app.createdAt;
                return (
                  <tr
                    key={app._id}
                    onClick={() => onSelectRow?.(app)}
                    className="cursor-pointer transition hover:bg-ink-50/80 dark:hover:bg-ink-800/50"
                  >
                    <td className="px-4 py-3.5 font-medium text-ink-900 dark:text-white">{roleTitle}</td>
                    <td className="px-4 py-3.5 text-ink-600 dark:text-ink-300">{companyName}</td>
                    <td className="px-4 py-3.5 text-xs text-ink-500">
                      {appliedDate ? new Date(appliedDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectRow?.(app)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
                        >
                          <Eye size={13} /> Inspect
                        </button>
                        {onWithdraw && ['applied', 'shortlisted', 'interviewing'].includes(app.status) && (
                          <button
                            type="button"
                            onClick={() => onWithdraw(app._id)}
                            className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-ink-500">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1.5 hover:bg-ink-50 disabled:opacity-40 dark:border-ink-700 dark:hover:bg-ink-800"
            >
              <ChevronLeft size={13} /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1.5 hover:bg-ink-50 disabled:opacity-40 dark:border-ink-700 dark:hover:bg-ink-800"
            >
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
