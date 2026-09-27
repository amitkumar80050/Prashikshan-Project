import { useState } from 'react';
import { useScheduleInterviewMutation } from './jobApi';
import Button from '../../components/Button';

export default function InterviewScheduler({ targetType, targetId, onScheduled }) {
  const [scheduleInterview, { isLoading }] = useScheduleInterviewMutation();
  const [scheduledAt, setScheduledAt] = useState('');
  const [mode, setMode] = useState('online');
  const [link, setLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await scheduleInterview({ targetType, targetId, scheduledAt, mode, link }).unwrap();
    onScheduled?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="datetime-local"
        value={scheduledAt}
        onChange={(e) => setScheduledAt(e.target.value)}
        required
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
      />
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
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
      )}
      <Button type="submit" variant="accent" className="w-full" disabled={isLoading}>
        {isLoading ? 'Scheduling…' : 'Schedule'}
      </Button>
    </form>
  );
}