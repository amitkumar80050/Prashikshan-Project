import { useState } from 'react';
import { useGetUsersQuery, useUpdateUserStatusMutation, useUpdateUserRoleMutation } from './adminApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

const ROLES = [
  'super_admin', 'college_admin', 'placement_officer', 'student',
  'company_hr', 'recruiter', 'mentor', 'trainer', 'alumni',
];

export default function UserManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useGetUsersQuery({ page, limit: 15, search });
  const [updateUserStatus] = useUpdateUserStatusMutation();
  const [updateUserRole] = useUpdateUserRoleMutation();

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <select
          value={row.role}
          onChange={(e) => updateUserRole({ userId: row._id, role: e.target.value })}
          className="rounded-card border border-ink-100 px-2 py-1 text-xs outline-none"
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
      key: 'isActive',
      label: 'Status',
      render: (row) => <StatusBadge status={row.isActive ? 'verified' : 'rejected'} />,
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <Button
          variant={row.isActive ? 'ghost' : 'outline'}
          onClick={() => updateUserStatus({ userId: row._id, isActive: !row.isActive })}
        >
          {row.isActive ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">User Management</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        className="mb-4 w-full max-w-sm rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
      />

      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />
    </div>
  );
}