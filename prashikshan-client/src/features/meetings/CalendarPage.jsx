import { useState } from 'react';
import { Video, X, Plus } from 'lucide-react';
import {
  useListMeetingsQuery, useScheduleMeetingMutation,
  useCancelMeetingMutation, useCompleteMeetingMutation,
} from './meetingsApi';
import Button from '../../components/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function CalendarPage() {
  const { data, isLoading } = useListMeetingsQuery();
  const [scheduleMeeting, { isLoading: scheduling, error }] = useScheduleMeetingMutation();
  const [cancelMeeting] = useCancelMeetingMutation();
  const [completeMeeting] = useCompleteMeetingMutation();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ title: '', scheduledAt: '', durationMinutes: 30, notes: '' });

  const meetings = data?.data || [];
  const now = new Date();
  const upcoming = meetings
    .filter((m) => m.status === 'scheduled' && new Date(m.scheduledAt) >= now)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  const past = meetings
    .filter((m) => m.status !== 'scheduled' || new Date(m.scheduledAt) < now)
    .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await scheduleMeeting({ ...form, durationMinutes: Number(form.durationMinutes) }).unwrap();
    setForm({ title: '', scheduledAt: '', durationMinutes: 30, notes: '' });
    setFormOpen(false);
  };

  const statusColor = {
    scheduled: 'bg-accent-50 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400',
    ongoing: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400',
    completed: 'bg-ink-100 text-ink-500 dark:bg-ink-800',
    cancelled: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Calendar</h1>
        <Button variant="accent" onClick={() => setFormOpen((o) => !o)}>
          <Plus size={16} className="mr-1 inline" /> Schedule meeting
        </Button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="mb-6 space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <input
            placeholder="Meeting title"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
          />
          <div className="flex gap-3">
            <input
              type="datetime-local"
              required
              value={form.scheduledAt}
              onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
            />
            <input
              type="number"
              placeholder="Duration (min)"
              value={form.durationMinutes}
              onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
              className="w-32 rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
            />
          </div>
          <textarea
            placeholder="Notes (optional)"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
          />
          {error && <p className="text-sm text-red-600">{error.data?.message || 'Failed to schedule.'}</p>}
          <Button type="submit" variant="accent" disabled={scheduling}>
            {scheduling ? 'Scheduling…' : 'Schedule'}
          </Button>
        </form>
      )}

      {isLoading ? (
        <SkeletonCard />
      ) : (
        <>
          <h2 className="mb-3 text-sm font-semibold text-ink-500">Upcoming</h2>
          <div className="mb-8 space-y-2">
            {upcoming.length === 0 && <p className="text-sm text-ink-400">No upcoming meetings.</p>}
            {upcoming.map((m) => (
              <div key={m._id} className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
                <div className="mb-1 flex items-center justify-between">
                  <p className="font-medium">{m.title}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusColor[m.status]}`}>{m.status}</span>
                </div>
                <p className="mb-2 text-xs text-ink-400">
                  {new Date(m.scheduledAt).toLocaleString()} · {m.durationMinutes} min
                </p>
                {m.notes && <p className="mb-2 text-sm text-ink-600 dark:text-ink-300">{m.notes}</p>}
                <div className="flex items-center gap-3">
                  
                    href={m.joinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs font-medium text-accent-600 hover:underline"
                  <a>
                    <Video size={13} /> Join
                  </a>
                  <button onClick={() => completeMeeting(m._id)} className="text-xs text-ink-500 hover:underline">
                    Mark completed
                  </button>
                  <button onClick={() => cancelMeeting(m._id)} className="flex items-center gap-1 text-xs text-red-600 hover:underline">
                    <X size={12} /> Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>

          <h2 className="mb-3 text-sm font-semibold text-ink-500">Past & cancelled</h2>
          <div className="space-y-2">
            {past.length === 0 && <p className="text-sm text-ink-400">Nothing here yet.</p>}
            {past.map((m) => (
              <div key={m._id} className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{m.title}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusColor[m.status]}`}>{m.status}</span>
                </div>
                <p className="text-xs text-ink-400">{new Date(m.scheduledAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
