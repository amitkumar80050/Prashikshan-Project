import { useState } from 'react';
import { Search, MoreVertical } from 'lucide-react';
import {
  useListUsersQuery, useAssignUserRoleMutation,
  useDeactivateUserMutation, useReactivateUserMutation,
} from './usersApi';
import Avatar from '../../components/ui/Avatar';
import Dropdown from '../../components/ui/Dropdown';
import { SkeletonTable } from '../../components/ui/Skeleton';

const ROLES = [
  'student', 'college_admin', 'placement_officer', 'mentor',
  'trainer', 'company_hr', 'recruiter', 'alumni', 'super_admin',
];

export default function UserManagementPage() {
  const [filters, setFilters] = useState({ search: '', role: '', page: 1, limit: 20 });
  const { data, isLoading } = useListUsersQuery(filters);
  const [assignRole] = useAssignUserRoleMutation();
  const [deactivate] = useDeactivateUserMutation();
  const [reactivate] = useReactivateUserMutation();

  const users = data?.data || [];
  const meta = data?.meta || {};

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">User Management</h1>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            placeholder="Search by name or email..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            className="w-full rounded-card border border-ink-100 py-2 pl-9 pr-3 text-sm outline-none focus:border-ink-500 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>
        <select
          value={filters.role}
          onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value, page: 1 }))}
          className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{r.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <SkeletonTable rows={8} cols={5} />
      ) : (
        <div className="overflow-x-auto rounded-card border border-ink-100 dark:border-ink-800">
          <table className="w-full text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase text-ink-400 dark:border-ink-800 dark:bg-ink-800">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-ink-50 last:border-0 dark:border-ink-800">
                  <td className="flex items-center gap-2 px-4 py-3">
                    <Avatar name={`${u.firstName} ${u.lastName}`} src={u.profile?.avatar} size={28} />
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="px-4 py-3 text-ink-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => assignRole({ id: u.id, role: e.target.value })}
                      className="rounded border border-ink-100 bg-transparent px-2 py-1 text-xs dark:border-ink-800"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs ${u.isActive ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Dropdown trigger={<MoreVertical size={16} />} align="right">
                      {u.isActive ? (
                        <button onClick={() => deactivate(u.id)} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-ink-50 dark:hover:bg-ink-800">
                          Deactivate
                        </button>
                      ) : (
                        <button onClick={() => reactivate(u.id)} className="block w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-ink-50 dark:hover:bg-ink-800">
                          Reactivate
                        </button>
                      )}
                    </Dropdown>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <button
            disabled={filters.page <= 1}
            onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            className="rounded border border-ink-100 px-3 py-1 disabled:opacity-40 dark:border-ink-800"
          >
            Previous
          </button>
          <span className="text-ink-400">Page {meta.page} of {meta.totalPages}</span>
          <button
            disabled={filters.page >= meta.totalPages}
            onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            className="rounded border border-ink-100 px-3 py-1 disabled:opacity-40 dark:border-ink-800"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}