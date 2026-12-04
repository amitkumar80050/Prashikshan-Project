import { useState } from 'react';
import { Search, UserCheck, UserX, Shield, Filter, RefreshCw } from 'lucide-react';
import {
  useGetUsersQuery,
  useUpdateUserStatusMutation,
  useUpdateUserRoleMutation,
  useBulkUserActionMutation,
} from './adminApi';
import DataTable from './components/DataTable';
import BulkActions from './components/BulkActions';
import AdminNav from './components/AdminNav';

const ROLES = [
  'student',
  'college_admin',
  'placement_officer',
  'company_hr',
  'recruiter',
  'mentor',
  'trainer',
  'alumni',
  'super_admin',
];

export default function UserManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const { data, isLoading, refetch } = useGetUsersQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
    role: roleFilter || undefined,
    status: statusFilter || undefined,
  });

  const [updateUserStatus] = useUpdateUserStatusMutation();
  const [updateUserRole] = useUpdateUserRoleMutation();
  const [bulkUserAction, { isLoading: isBulkLoading }] = useBulkUserActionMutation();

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const rows = data?.items || [];
    if (rows.length === 0) return;
    const allIds = rows.map((r) => r._id || r.id);
    const allSelected = allIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !allIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...allIds])));
    }
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleExecuteBulkAction = async ({ action, role, reason }) => {
    try {
      await bulkUserAction({
        userIds: selectedIds,
        action,
        role,
        reason,
      }).unwrap();
      setSelectedIds([]);
    } catch (err) {
      console.error('Bulk action failed:', err);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'User Name & Contact',
      render: (row) => (
        <div>
          <p className="font-semibold text-ink-900 dark:text-white">
            {row.name || `${row.firstName} ${row.lastName || ''}`.trim() || 'User'}
          </p>
          <p className="text-xs text-ink-500 dark:text-ink-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role Assignment',
      render: (row) => (
        <select
          value={row.role}
          onChange={(e) => updateUserRole({ userId: row._id || row.id, role: e.target.value })}
          className="rounded-card border border-ink-200 bg-white px-2 py-1 text-xs font-medium text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r.replace('_', ' ')}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'organization',
      label: 'Affiliation',
      render: (row) => (
        <span className="text-xs text-ink-600 dark:text-ink-400">
          {row.college?.name || row.company?.name || 'Platform Independent'}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            row.isActive
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
          }`}
        >
          {row.isActive ? 'Active' : 'Deactivated'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => {
        const rowId = row._id || row.id;
        return (
          <button
            type="button"
            onClick={() =>
              updateUserStatus({
                userId: rowId,
                isActive: !row.isActive,
                reason: row.isActive ? 'Administrative deactivation' : 'Administrative reactivation',
              })
            }
            className={`inline-flex items-center gap-1 rounded-card px-2.5 py-1 text-xs font-medium transition ${
              row.isActive
                ? 'border border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-400 dark:hover:bg-amber-950'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {row.isActive ? <UserX size={12} /> : <UserCheck size={12} />}
            <span>{row.isActive ? 'Deactivate' : 'Activate'}</span>
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <AdminNav />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
            User Directory & Access Control
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Audit user accounts, reassign system roles, toggle active status, and perform governed bulk operations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-1.5 self-start rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
        >
          <RefreshCw size={12} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-card border border-ink-100 bg-white p-4 shadow-card sm:flex-row sm:items-center dark:border-ink-800 dark:bg-ink-900">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search users by name, email, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-card border border-ink-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.replace('_', ' ')}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          >
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Bulk Operations Toolbar */}
      <BulkActions
        selectedCount={selectedIds.length}
        onClearSelection={handleClearSelection}
        onExecuteBulkAction={handleExecuteBulkAction}
        isLoading={isBulkLoading}
      />

      {/* Data Table */}
      <DataTable
        columns={columns}
        rows={data?.items || []}
        meta={data?.meta}
        onPageChange={setPage}
        isLoading={isLoading}
        selectedIds={selectedIds}
        onSelectRow={handleSelectRow}
        onSelectAll={handleSelectAll}
        emptyMessage="No users found matching search and filter parameters."
      />
    </div>
  );
}