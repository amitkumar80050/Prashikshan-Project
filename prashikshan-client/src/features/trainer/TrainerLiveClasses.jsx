import { useState } from 'react';
import { CalendarClock, ExternalLink, Video } from 'lucide-react';
import { useGetBatchesQuery, useGetLiveClassesQuery, useScheduleLiveClassMutation, useUpdateLiveClassStatusMutation } from './trainerApi';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';

function localDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Time to be confirmed' : date.toLocaleString();
}

export default function TrainerLiveClasses() {
  const { data: batchesData } = useGetBatchesQuery({ page: 1, limit: 100 });
  const { data: meetings = [], isLoading, isError, error } = useGetLiveClassesQuery();
  const [scheduleClass, { isLoading: isScheduling }] = useScheduleLiveClassMutation();
  const [changeStatus, { isLoading: isUpdating }] = useUpdateLiveClassStatusMutation();
  const [form, setForm] = useState({ title: '', batchId: '', scheduledAt: '', durationMinutes: 60, notes: '' });
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const batches = batchesData?.items || [];
  const trainingMeetings = meetings.filter((meeting) => meeting.batchId);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setFormError('');
    try {
      const scheduledAt = new Date(form.scheduledAt);
      if (!form.batchId || Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
        setFormError('Choose a batch and a future start time.');
        return;
      }
      await scheduleClass({ ...form, scheduledAt: scheduledAt.toISOString(), durationMinutes: Number(form.durationMinutes) }).unwrap();
      setForm({ title: '', batchId: '', scheduledAt: '', durationMinutes: 60, notes: '' });
      setMessage('Live class scheduled. Enrolled students have been invited.');
    } catch (requestError) {
      setFormError(requestError?.data?.message || 'The live class could not be scheduled.');
    }
  };

  const handleStatus = async (meetingId, status) => {
    setFormError('');
    try {
      await changeStatus({ meetingId, status }).unwrap();
    } catch (requestError) {
      setFormError(requestError?.data?.message || 'The live class could not be updated.');
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Live classes</h1>
        <p className="mt-1 text-sm text-ink-500">Schedule a session for a batch and share its secure invite with enrolled students.</p>
      </header>
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900 sm:grid-cols-2">
        <label className="text-sm font-medium text-ink-700 dark:text-ink-300">
          Class title
          <input className="input mt-1 w-full" value={form.title} maxLength={120} required
            onChange={(event) => setForm({ ...form, title: event.target.value })} />
        </label>
        <label className="text-sm font-medium text-ink-700 dark:text-ink-300">
          Batch
          <select className="input mt-1 w-full" value={form.batchId} required
            onChange={(event) => setForm({ ...form, batchId: event.target.value })}>
            <option value="">Select a batch</option>
            {batches.map((batch) => <option key={batch._id} value={batch._id}>{batch.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-ink-700 dark:text-ink-300">
          Starts at
          <input className="input mt-1 w-full" type="datetime-local" value={form.scheduledAt} required
            onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} />
        </label>
        <label className="text-sm font-medium text-ink-700 dark:text-ink-300">
          Duration (minutes)
          <input className="input mt-1 w-full" type="number" min="1" max="720" value={form.durationMinutes} required
            onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })} />
        </label>
        <label className="text-sm font-medium text-ink-700 dark:text-ink-300 sm:col-span-2">
          Notes for students
          <textarea className="input mt-1 w-full" rows={2} maxLength={1000} value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })} />
        </label>
        {formError && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{formError}</p>}
        {message && <p role="status" className="text-sm text-teal-700 sm:col-span-2">{message}</p>}
        <div className="sm:col-span-2 sm:text-right">
          <Button type="submit" variant="accent" disabled={isScheduling}><CalendarClock size={16} />{isScheduling ? 'Scheduling…' : 'Schedule class'}</Button>
        </div>
      </form>

      {isLoading && <p className="text-ink-500">Loading live classes…</p>}
      {isError && <p role="alert" className="text-sm text-red-600">{error?.data?.message || 'Could not load live classes.'}</p>}
      {!isLoading && !isError && trainingMeetings.length === 0 && (
        <div className="rounded-card border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500 dark:border-ink-700">
          <Video className="mx-auto mb-2" size={24} />No live classes scheduled for your batches yet.
        </div>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        {trainingMeetings.map((meeting) => (
          <article key={meeting._id} className="space-y-3 rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-ink-900 dark:text-white">{meeting.title}</h2>
                <p className="mt-1 text-sm text-ink-500">{localDateTime(meeting.scheduledAt)} · {meeting.durationMinutes} min</p>
              </div>
              <StatusBadge status={meeting.status} />
            </div>
            {meeting.notes && <p className="text-sm text-ink-600 dark:text-ink-300">{meeting.notes}</p>}
            <div className="flex flex-wrap gap-2">
              {meeting.joinUrl && meeting.status !== 'cancelled' && meeting.status !== 'completed' && (
                <a href={meeting.joinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-card bg-ink-900 px-3 py-2 text-sm font-medium text-white hover:bg-ink-700">
                  Join class <ExternalLink size={14} />
                </a>
              )}
              {meeting.status === 'scheduled' && (
                <>
                  <Button variant="outline" disabled={isUpdating} onClick={() => handleStatus(meeting._id, 'start')}>Start class</Button>
                  <Button variant="ghost" disabled={isUpdating} onClick={() => handleStatus(meeting._id, 'cancel')}>Cancel</Button>
                </>
              )}
              {meeting.status === 'ongoing' && <Button variant="outline" disabled={isUpdating} onClick={() => handleStatus(meeting._id, 'complete')}>Complete class</Button>}
              {meeting.status === 'completed' && meeting.recordingUrl && (
                <a href={meeting.recordingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-card border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-100">
                  <Video size={14} /> Watch Recording
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
