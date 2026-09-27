import { useState } from 'react';
import { Pin, Trash2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useListNoticesQuery, useCreateNoticeMutation, useDeleteNoticeMutation } from './collegeApi';
import Button from '../../components/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

const ROLES = ['student', 'mentor', 'trainer', 'placement_officer'];

export default function NoticesPage() {
  const { user } = useAuth();
  const { data, isLoading } = useListNoticesQuery(user?.college, { skip: !user?.college });
  const [createNotice, { isLoading: posting }] = useCreateNoticeMutation();
  const [deleteNotice] = useDeleteNoticeMutation();
  const [form, setForm] = useState({ title: '', content: '', targetRoles: ['student'] });

  const notices = data?.data || [];

  const toggleRole = (role) => {
    setForm((f) => ({
      ...f,
      targetRoles: f.targetRoles.includes(role) ? f.targetRoles.filter((r) => r !== role) : [...f.targetRoles, role],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createNotice({ id: user.college, ...form }).unwrap();
    setForm({ title: '', content: '', targetRoles: ['student'] });
  };

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Notices</h1>

      {isLoading ? (
        <SkeletonCard />
      ) : (
        <div className="mb-6 space-y-2">
          {notices.length === 0 && <p className="text-sm text-ink-400">No notices posted yet.</p>}
          {notices.map((n) => (
            <div key={n._id} className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
              <div className="mb-1 flex items-start justify-between">
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  {n.isPinned && <Pin size={13} className="text-accent-600" />} {n.title}
                </p>
                <button onClick={() => deleteNotice({ id: user.college, noticeId: n._id })} className="text-ink-400 hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
              <p className="text-sm text-ink-600 dark:text-ink-300">{n.content}</p>
              <p className="mt-2 text-xs text-ink-400">{new Date(n.createdAt).toLocaleDateString()} · visible to: {n.targetRoles.join(', ')}</p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">Post a notice</h3>
        <input placeholder="Title" required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <textarea placeholder="Content" required rows={3} value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => toggleRole(r)}
              className={`rounded-full px-3 py-1 text-xs capitalize ${
                form.targetRoles.includes(r) ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900' : 'bg-ink-100 text-ink-500 dark:bg-ink-800'
              }`}
            >
              {r.replace('_', ' ')}
            </button>
          ))}
        </div>
        <Button type="submit" variant="accent" disabled={posting}>
          {posting ? 'Posting…' : 'Post notice'}
        </Button>
      </form>
    </div>
  );
}