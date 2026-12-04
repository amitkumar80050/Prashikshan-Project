import { Shield, UserMinus } from 'lucide-react';

export default function TeamTable({ members = [], onChangeRole, onRevoke, canManage = true }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-100 bg-ink-50/70 text-xs font-semibold uppercase tracking-wider text-ink-500 dark:border-ink-800 dark:bg-ink-800/50">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              {canManage && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
            {members.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-ink-400">
                  No HR or recruiter team members added yet.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-800/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink-900 dark:text-white">
                      {`${m.firstName || ''} ${m.lastName || ''}`.trim() || m.email}
                    </p>
                    <p className="text-xs text-ink-400">{m.email} · {m.designation || m.role}</p>
                  </td>
                  <td className="px-4 py-3">
                    {canManage ? (
                      <select
                        value={m.role}
                        onChange={(e) => onChangeRole?.(m._id, e.target.value)}
                        className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs font-semibold dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                      >
                        <option value="company_hr">Company HR</option>
                        <option value="recruiter">Recruiter</option>
                      </select>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold capitalize">
                        <Shield size={12} /> {m.role?.replace(/_/g, ' ')}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      m.isActive !== false
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-ink-100 text-ink-500'
                    }`}>
                      {m.isActive !== false ? 'Active' : 'Revoked'}
                    </span>
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      {m.isActive !== false && (
                        <button
                          type="button"
                          onClick={() => onRevoke?.(m._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <UserMinus size={12} /> Revoke
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
