import { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useListCompanyTeamQuery,
  useInviteTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useRemoveTeamMemberMutation,
} from './companyApi';
import TeamTable from '../../components/company/TeamTable';
import Toast from '../../components/Toast';

export default function RecruitersPage() {
  const { user } = useAuth();
  const companyId = user?.company;
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', role: 'recruiter', designation: '' });

  const { data: members = [] } = useListCompanyTeamQuery(companyId, { skip: !companyId });
  const [inviteMember, { isLoading: inviting }] = useInviteTeamMemberMutation();
  const [updateMember] = useUpdateTeamMemberMutation();
  const [removeMember] = useRemoveTeamMemberMutation();

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteMember({ id: companyId, ...form }).unwrap();
      setInviteOpen(false);
      setForm({ firstName: '', lastName: '', email: '', role: 'recruiter', designation: '' });
      setToast({ message: 'Team member invited successfully', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not invite member', type: 'error' });
    }
  };

  const handleChangeRole = async (userId, role) => {
    try {
      await updateMember({ id: companyId, userId, role }).unwrap();
      setToast({ message: 'Team role updated', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Role update failed', type: 'error' });
    }
  };

  const handleRevoke = async (userId) => {
    try {
      await removeMember({ id: companyId, userId }).unwrap();
      setToast({ message: 'Team access revoked', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not revoke access', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">HR & Recruiter Team</h1>
          <p className="mt-1 text-sm text-ink-500">
            Onboard HR leads and recruiters, assign role permissions, and manage access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700"
        >
          <UserPlus size={15} /> Invite Team Member
        </button>
      </div>

      <TeamTable
        members={members}
        canManage={user?.role === 'company_hr' || user?.role === 'super_admin'}
        onChangeRole={handleChangeRole}
        onRevoke={handleRevoke}
      />

      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Invite HR / Recruiter</h2>
              <button type="button" onClick={() => setInviteOpen(false)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleInvite} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">First Name *</span>
                  <input
                    required
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Last Name *</span>
                  <input
                    required
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Work Email *</span>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Role</span>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="recruiter">Recruiter</option>
                    <option value="company_hr">Company HR</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Designation</span>
                  <input
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="Talent Lead"
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={inviting}
                className="w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {inviting ? 'Sending Invite...' : 'Send Team Invite'}
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
