import { useState } from 'react';
import { Plus, Trash2, Megaphone } from 'lucide-react';
import { useGetAnnouncementsQuery, useCreateAnnouncementMutation, useDeactivateAnnouncementMutation } from './adminApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

export default function AnnouncementsPage() {
  const { data: announcements = [], isLoading } = useGetAnnouncementsQuery();
  const [createAnnouncement, { isLoading: isCreating }] = useCreateAnnouncementMutation();
  const [deactivateAnnouncement] = useDeactivateAnnouncementMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('all');

  const handleCreate = async (e) => {
    e.preventDefault();
    await createAnnouncement({ title, body, audience }).unwrap();
    setOpen(false);
    setTitle('');
    setBody('');
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Announcements</h1>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New announcement
        </Button>
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading…</p>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <div key={a._id} className="flex items-start justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
              <div className="flex gap-3">
                <Megaphone size={18} className="mt-0.5 text-amber-600" />
                <div>
                  <p className="font-medium text-ink-900">{a.title}</p>
                  <p className="text-sm text-ink-500">{a.body}</p>
                  <p className="mt-1 text-xs text-ink-300">
                    {a.audience} · {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => deactivateAnnouncement(a._id)} className="text-ink-300 hover:text-red-600">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {announcements.length === 0 && <p className="text-ink-500">No active announcements.</p>}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New announcement">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Message"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          >
            <option value="all">Everyone</option>
            <option value="students">Students</option>
            <option value="colleges">Colleges</option>
            <option value="companies">Companies</option>
            <option value="mentors">Mentors</option>
          </select>
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Posting…' : 'Post announcement'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}