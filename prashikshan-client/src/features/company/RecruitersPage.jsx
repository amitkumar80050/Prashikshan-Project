import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { useListRecruitersQuery, useInviteRecruiterMutation, useRemoveRecruiterMutation } from './companyApi';
import Button from '../../components/Button';
import { SkeletonTable } from '../../components/ui/Skeleton';

export default function RecruitersPage() {
  const { user } = useAuth();
  const { data, isLoading } = useListRecruitersQuery(user?.company, { skip: !user?.company });
  const [inviteRecruiter, { isLoading: inviting, error }] = useInviteRecruiterMutation();
  const [removeRecruiter] = useRemoveRecruiterMutation();
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '' });
  const [invited, setInvited] = useState(false);

  if (!user?.company) return <p className="text-sm text-ink-400">No company linked to your account yet.</p>;

  const recruiters = data?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    await inviteRecruiter({ id: user.company, ...form }).unwrap();
    setForm({ email: '', firstName: '', lastName: '' });
    setInvited(true);
    setTimeout(() => setInvited(false), 4000);
  };

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Recruiters</h1>

      {isLoading ? (
        <SkeletonTable rows={3} cols={3} />
      ) : (
        <div className="mb-6 space-y-2">
          {recruiters.length === 0 && <p className="text-sm text-ink-400">No recruiters added yet.</p>}
          {recruiters.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 dark:border-ink-800">
              <div>
                <p className="text-sm font-medium">{r.firstName} {r.lastName}</p>
                <p className="text-xs text-ink-400">{r.email}</p>
              </div>
              <button onClick={() => removeRecruiter({ id: user.company, userId: r.id })} className="text-xs text-red-600 hover:underline">
                Deactivate
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">Invite recruiter</h3>
        <div className="flex gap-3">
          <input placeholder="First name" required value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input placeholder="Last name" required value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        <input type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        {error && <p className="text-sm text-red-600">{error.data?.message || 'Invite failed.'}</p>}
        {invited && <p className="text-sm text-green-600">Invitation sent.</p>}
        <Button type="submit" variant="accent" disabled={inviting}>
          {inviting ? 'Sending invite…' : 'Send invite'}
        </Button>
      </form>
    </div>
  );
}