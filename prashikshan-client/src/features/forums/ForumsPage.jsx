import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pin, Lock, MessageSquare } from 'lucide-react';
import { useGetForumThreadsQuery, useCreateForumThreadMutation } from './forumApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

export default function ForumsPage() {
  const { data, isLoading } = useGetForumThreadsQuery({ page: 1, limit: 20 });
  const [createThread, { isLoading: isCreating }] = useCreateForumThreadMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('general');

  const handleCreate = async (e) => {
    e.preventDefault();
    await createThread({ title, body, category }).unwrap();
    setOpen(false);
    setTitle('');
    setBody('');
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Discussion Forums</h1>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New thread
        </Button>
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading threads…</p>
      ) : (
        <div className="space-y-2">
          {(data?.items || []).map((thread) => (
            <Link
              key={thread._id}
              to={`/forums/${thread._id}`}
              className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card hover:border-ink-300"
            >
              <div className="flex items-center gap-2">
                {thread.isPinned && <Pin size={14} className="text-amber-600" />}
                {thread.isLocked && <Lock size={14} className="text-ink-300" />}
                <div>
                  <p className="font-medium text-ink-900">{thread.title}</p>
                  <p className="text-xs text-ink-500">
                    {thread.createdBy?.name} · {thread.category}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-xs text-ink-300">
                <MessageSquare size={12} /> {thread.postCount}
              </span>
            </Link>
          ))}
          {(data?.items || []).length === 0 && <p className="text-ink-500">No threads yet — start the discussion.</p>}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Start a new thread">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Thread title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          >
            <option value="general">General</option>
            <option value="internships">Internships</option>
            <option value="jobs">Jobs</option>
            <option value="courses">Courses</option>
          </select>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            placeholder="What's on your mind?"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Posting…' : 'Create thread'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}