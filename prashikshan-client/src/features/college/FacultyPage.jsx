import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { useListFacultyQuery, useInviteFacultyMutation, useRemoveFacultyMutation } from './collegeApi';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/Button';
import { SkeletonTable } from '../../components/ui/Skeleton';

const FACULTY_ROLES = ['mentor', 'trainer', 'placement_officer'];

export default function FacultyPage() {
  const { user } = useAuth();
  const { data, isLoading } = useListFacultyQuery({ id: user?.college }, { skip: !user?.college });
  const [inviteFaculty, { isLoading: inviting, error }] = useInviteFacultyMutation();
  const [removeFaculty] = useRemoveFacultyMutation();
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', role: 'mentor' });
  const [invited, setInvited] = useState(false);

  if (!user?.college) return <p className="text-sm text-ink-400">No college linked to your account yet.</p>;

  const faculty = data?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    await inviteFaculty({ id: user.college, ...form }).unwrap();
    setForm({ email: '', firstName: '', lastName: '', role: 'mentor' });
    setInvited(true);
    setTimeout(() => setInvited(false), 4000);
  };

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Faculty</h1>

      {isLoading ? (
        <SkeletonTable rows={4} cols={4} />
      ) : (
        <div className="mb-6 space-y-2">
          {faculty.length === 0 && <p className="text-sm text-ink-400">No faculty added yet.</p>}
          {faculty.map((f) => (
            <div key={f.id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 dark:border-ink-800">
              <div className="flex items-center gap-3">
                <Avatar name={`${f.firstName} ${f.lastName}`} src={f.profile?.avatar} size={32} />
                <div>
                  <p className="text-sm font-medium">{f.firstName} {f.lastName}</p>
                  <p className="text-xs capitalize text-ink-400">{f.role.replace('_', ' ')} · {f.email}</p>
                </div>
              </div>
              <button onClick={() => removeFaculty({ id: user.college, userId: f.id })} className="text-xs text-red-600 hover:underline">
                Deactivate
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">Invite faculty member</h3>
        <div className="flex gap-3">
          <input placeholder="First name" required value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input placeholder="Last name" required value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        <input type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm capitalize dark:border-ink-800 dark:bg-ink-900">
          {FACULTY_ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
        </select>
        {error && <p className="text-sm text-red-600">{error.data?.message || 'Invite failed.'}</p>}
        {invited && <p className="text-sm text-green-600">Invitation sent — they'll receive a set-password email.</p>}
        <Button type="submit" variant="accent" disabled={inviting}>
          {inviting ? 'Sending invite…' : 'Send invite'}
        </Button>
      </form>
    </div>
  );
}