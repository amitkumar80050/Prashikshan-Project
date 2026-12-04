import { useState } from 'react';
import { Calendar, X } from 'lucide-react';

export default function SessionModal({
  open,
  mode = 'book', // 'book' | 'reschedule'
  initialScheduledAt = '',
  initialAgenda = '',
  onClose,
  onSubmit,
  submitting = false,
  errorMessage = '',
}) {
  const [scheduledAt, setScheduledAt] = useState(initialScheduledAt);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [agenda, setAgenda] = useState(initialAgenda);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ scheduledAt, durationMinutes: Number(durationMinutes), agenda });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
        <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-primary-600" />
            <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
              {mode === 'reschedule' ? 'Reschedule Mentorship Session' : 'Book Mentorship Session'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="text-ink-400 hover:text-ink-700">
            <X size={18} />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Date & Time *</span>
            <input
              required
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Duration</span>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Session Agenda / Topic *</span>
            <textarea
              required
              rows={3}
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              placeholder="e.g. System design mock interview & resume walkthrough"
              className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {submitting ? 'Validating Slot...' : mode === 'reschedule' ? 'Confirm Reschedule' : 'Confirm Session Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
