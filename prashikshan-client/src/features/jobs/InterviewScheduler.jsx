import { useState } from 'react';
import { useScheduleInterviewMutation } from './jobApi';
import Button from '../../components/Button';

export default function InterviewScheduler({ targetType, targetId, onScheduled }) {
  const [scheduleInterview, { isLoading, error }] = useScheduleInterviewMutation();
  const [scheduledAt, setScheduledAt] = useState('');
  const [round, setRound] = useState('technical');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [mode, setMode] = useState('online');
  const [link, setLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await scheduleInterview({ targetType, targetId, scheduledAt, round, durationMinutes: Number(durationMinutes), mode, link: mode === 'online' ? link : undefined }).unwrap();
      onScheduled?.();
    } catch {
      // The mutation error is rendered in the form.
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <select value={round} onChange={(e) => setRound(e.target.value)} className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm">
        <option value="technical">Technical interview</option>
        <option value="hr">HR interview</option>
        <option value="managerial">Managerial interview</option>
        <option value="other">Other round</option>
      </select>
      <input
        type="datetime-local"
        value={scheduledAt}
        onChange={(e) => setScheduledAt(e.target.value)}
        min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
        required
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
      />
      <label className="block text-xs text-ink-500">Duration
        <select value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm">
          <option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option>
        </select>
      </label>
      <select
        value={mode}
        onChange={(e) => setMode(e.target.value)}
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
      >
        <option value="online">Online</option>
        <option value="onsite">Onsite</option>
        <option value="phone">Phone</option>
      </select>
      {mode === 'online' && (
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="Meeting link"
          type="url"
          required
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error.data?.message || 'Could not schedule this interview.'}</p>}
      <Button type="submit" variant="accent" className="w-full" disabled={isLoading}>
        {isLoading ? 'Scheduling…' : 'Schedule'}
      </Button>
    </form>
  );
}