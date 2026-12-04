import { useState } from 'react';
import { History, List, GitCommit, Search, RefreshCw, Filter } from 'lucide-react';
import { useGetAuditLogsQuery } from './adminApi';
import DataTable from './components/DataTable';
import AuditTimeline from './components/AuditTimeline';
import AdminNav from './components/AdminNav';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [actionSearch, setActionSearch] = useState('');
  const [targetTypeFilter, setTargetTypeFilter] = useState('');
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' | 'table'

  const { data, isLoading, refetch } = useGetAuditLogsQuery({
    page,
    limit: 30,
    action: actionSearch.trim() || undefined,
    targetType: targetTypeFilter || undefined,
  });

  const columns = [
    {
      key: 'action',
      label: 'Privileged Action',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-accent-700 dark:text-accent-400">
          {row.action}
        </span>
      ),
    },
    {
      key: 'actor',
      label: 'Attributed Actor',
      render: (row) => (
        <div>
          <p className="font-medium text-ink-900 dark:text-white">
            {row.actor?.firstName
              ? `${row.actor.firstName} ${row.actor.lastName || ''}`
              : row.actor?.email || 'System'}
          </p>
          <p className="text-xs text-ink-400">{row.actor?.email}</p>
        </div>
      ),
    },
    {
      key: 'target',
      label: 'Target Entity',
      render: (row) => (
        <span className="rounded-card bg-ink-100 px-2 py-0.5 text-xs text-ink-700 dark:bg-ink-800 dark:text-ink-300">
          {row.targetType || 'System'} {row.targetId ? `#${String(row.targetId).slice(-6)}` : ''}
        </span>
      ),
    },
    {
      key: 'ip',
      label: 'Origin IP',
      render: (row) => <span className="font-mono text-xs text-ink-500">{row.ip || '127.0.0.1'}</span>,
    },
    {
      key: 'createdAt',
      label: 'Timestamp',
      render: (row) => (
        <span className="text-xs text-ink-500">
          {new Date(row.createdAt).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminNav />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
            Immutable Audit Trail & Activity Logs
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Every privileged administrative operation is permanently recorded with actor identity, action signature, and IP origin.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2">
          <div className="flex rounded-card border border-ink-200 bg-white p-0.5 shadow-sm dark:border-ink-700 dark:bg-ink-900">
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1.5 rounded-card px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'timeline'
                  ? 'bg-accent-600 text-white shadow-sm'
                  : 'text-ink-600 hover:text-ink-900 dark:text-ink-300'
              }`}
            >
              <GitCommit size={14} />
              <span>Timeline</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-card px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-accent-600 text-white shadow-sm'
                  : 'text-ink-600 hover:text-ink-900 dark:text-ink-300'
              }`}
            >
              <List size={14} />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-card border border-ink-200 bg-white p-2 text-ink-600 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
            title="Refresh logs"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-card border border-ink-100 bg-white p-4 shadow-card sm:flex-row sm:items-center dark:border-ink-800 dark:bg-ink-900">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search by action name (e.g. user.deactivate, college.verify, role)..."
            value={actionSearch}
            onChange={(e) => {
              setActionSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-card border border-ink-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-ink-400" />
          <select
            value={targetTypeFilter}
            onChange={(e) => {
              setTargetTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          >
            <option value="">All Targets</option>
            <option value="User">User</option>
            <option value="College">College</option>
            <option value="Company">Company</option>
            <option value="Role">Role (RBAC)</option>
            <option value="Complaint">Complaint</option>
            <option value="Announcement">Announcement</option>
            <option value="PlatformSetting">Settings</option>
          </select>
        </div>
      </div>

      {/* Render selected view */}
      {viewMode === 'timeline' ? (
        <AuditTimeline logs={data?.items || []} isLoading={isLoading} />
      ) : (
        <DataTable
          columns={columns}
          rows={data?.items || []}
          meta={data?.meta}
          onPageChange={setPage}
          isLoading={isLoading}
          emptyMessage="No audit logs recorded for this criteria."
        />
      )}
    </div>
  );
}