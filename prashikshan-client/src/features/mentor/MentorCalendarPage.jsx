import { useEffect, useState } from 'react';
import { CalendarDays, Plus, Save, Trash2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetMyMentorProfileQuery,
  useGetMentorAvailabilityQuery,
  useUpdateMentorAvailabilityMutation,
  useGetMySessionsQuery,
  useRescheduleMentorSessionMutation,
  useCancelSessionMutation,
} from './mentorApi';
import AvailabilityCalendar from '../../components/mentor/AvailabilityCalendar';
import SessionModal from '../../components/mentor/SessionModal';
import Toast from '../../components/Toast';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function MentorCalendarPage() {
  const { user } = useAuth();
  const { data: profile } = useGetMyMentorProfileQuery();
  const mentorId = profile?._id || user?.id;
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));

  const { data: availabilityData } = useGetMentorAvailabilityQuery(
    { id: mentorId, date: selectedDate },
    { skip: !mentorId }
  );
  const { data: sessions = [] } = useGetMySessionsQuery();
  const [updateAvailability, { isLoading: saving }] = useUpdateMentorAvailabilityMutation();
  const [rescheduleSession, { isLoading: rescheduling }] = useRescheduleMentorSessionMutation();
  const [cancelSession] = useCancelSessionMutation();

  const [windows, setWindows] = useState([]);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleError, setRescheduleError] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (profile?.availability) {
      setWindows(profile.availability);
    }
  }, [profile]);

  const addWindow = () => {
    setWindows((prev) => [
      ...prev,
      { dayOfWeek: 1, startTime: '10:00', endTime: '12:00', timezone: 'Asia/Kolkata' },
    ]);
  };

  const updateWindow = (idx, field, val) => {
    setWindows((prev) => prev.map((w, i) => (i === idx ? { ...w, [field]: val } : w)));
  };

  const removeWindow = (idx) => {
    setWindows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveAvailability = async () => {
    try {
      await updateAvailability({ id: mentorId, availability: windows }).unwrap();
      setToast({ message: 'Weekly availability windows saved', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Availability windows cannot overlap on the same day', type: 'error' });
    }
  };

  const handleReschedule = async ({ scheduledAt, durationMinutes, agenda }) => {
    setRescheduleError('');
    try {
      await rescheduleSession({
        sessionId: rescheduleTarget._id,
        scheduledAt,
        durationMinutes,
        agenda,
      }).unwrap();
      setRescheduleTarget(null);
      setToast({ message: 'Session rescheduled without conflicts', type: 'success' });
    } catch (err) {
      setRescheduleError(err?.data?.message || 'Double-booking conflict detected');
    }
  };

  const upcoming = sessions.filter((s) => s.status === 'scheduled');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Mentorship Calendar & Availability</h1>
          <p className="mt-1 text-sm text-ink-500">
            Configure weekly recurring windows, preview conflict-free open slots, and manage booked sessions.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveAvailability}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
        >
          <Save size={15} /> {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1.3fr]">
        {/* Weekly Availability Configurator */}
        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-primary-600" />
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Weekly Recurring Windows</h2>
            </div>
            <button
              type="button"
              onClick={addWindow}
              className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100"
            >
              <Plus size={13} /> Add Window
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {windows.length === 0 ? (
              <p className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-xs text-ink-400 dark:border-ink-800">
                No recurring availability windows configured. Add a window to let students book open slots.
              </p>
            ) : (
              windows.map((w, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_95px_95px_32px] items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/50 p-2.5 dark:border-ink-800 dark:bg-ink-800/40">
                  <select
                    value={w.dayOfWeek}
                    onChange={(e) => updateWindow(idx, 'dayOfWeek', Number(e.target.value))}
                    className="rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-xs font-semibold dark:border-ink-700 dark:bg-ink-900 dark:text-white"
                  >
                    {DAYS.map((d, dIdx) => (
                      <option key={d} value={dIdx}>{d}</option>
                    ))}
                  </select>
                  <input
                    type="time"
                    value={w.startTime}
                    onChange={(e) => updateWindow(idx, 'startTime', e.target.value)}
                    className="rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-900 dark:text-white"
                  />
                  <input
                    type="time"
                    value={w.endTime}
                    onChange={(e) => updateWindow(idx, 'endTime', e.target.value)}
                    className="rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeWindow(idx)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Conflict-Free Slot Preview */}
        <AvailabilityCalendar
          availability={windows}
          openSlots={availabilityData?.openSlots || []}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          timezone={availabilityData?.timezone || 'Asia/Kolkata'}
        />
      </div>

      {/* Upcoming Booked Sessions with Reschedule / Cancel */}
      <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Booked Sessions ({upcoming.length})</h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-xs text-ink-400">No upcoming booked sessions.</p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {upcoming.map((s) => (
              <div key={s._id} className="rounded-xl border border-ink-100 bg-ink-50/40 p-4 dark:border-ink-800 dark:bg-ink-800/40">
                <p className="font-semibold text-ink-900 dark:text-white">
                  {s.mentee?.firstName} {s.mentee?.lastName}
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  {new Date(s.scheduledAt).toLocaleString()} · {s.durationMinutes || 30} min
                </p>
                {s.agenda && <p className="mt-2 text-xs text-ink-600 dark:text-ink-300">{s.agenda}</p>}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleError('');
                      setRescheduleTarget(s);
                    }}
                    className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
                  >
                    Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => cancelSession(s._id)}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SessionModal
        open={Boolean(rescheduleTarget)}
        mode="reschedule"
        initialAgenda={rescheduleTarget?.agenda || ''}
        errorMessage={rescheduleError}
        submitting={rescheduling}
        onClose={() => setRescheduleTarget(null)}
        onSubmit={handleReschedule}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
