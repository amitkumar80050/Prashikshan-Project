import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import {
  useListDrivesQuery,
  useListDriveApplicationsQuery,
  useListDriveInterviewsQuery,
  useScheduleDriveInterviewMutation,
} from './placementApi';
import InterviewCalendar from '../../components/placement/InterviewCalendar';
import Toast from '../../components/Toast';

export default function DriveInterviewsPage() {
  const [searchParams] = useSearchParams();
  const { data: drives = [] } = useListDrivesQuery();
  const [driveId, setDriveId] = useState(searchParams.get('driveId') || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!driveId && drives.length > 0) setDriveId(drives[0]._id);
  }, [drives, driveId]);

  const { data: interviews = [] } = useListDriveInterviewsQuery(driveId, { skip: !driveId });
  const { data: applications = [] } = useListDriveApplicationsQuery({ id: driveId }, { skip: !driveId });
  const [scheduleInterview, { isLoading: scheduling }] = useScheduleDriveInterviewMutation();

  const [form, setForm] = useState({
    applicationId: '',
    studentId: '',
    roundType: 'technical_panel',
    panelName: 'Panel A',
    scheduledAt: '',
    durationMinutes: 45,
    mode: 'online',
    meetingLink: '',
  });

  const handleSelectApplication = (appId) => {
    const app = applications.find((a) => a._id === appId);
    setForm((prev) => ({
      ...prev,
      applicationId: appId,
      studentId: app?.studentId?._id || '',
    }));
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await scheduleInterview({ id: driveId, ...form }).unwrap();
      setModalOpen(false);
      setToast({ message: 'Interview slot scheduled with zero clashes', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not schedule interview slot', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Interview Schedule & Panels</h1>
          <p className="mt-1 text-sm text-ink-500">
            Coordinate pre-placement talks, aptitude tests, technical panels, and HR slots with automatic clash detection.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={driveId}
            onChange={(e) => setDriveId(e.target.value)}
            className="rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          >
            {drives.map((d) => (
              <option key={d._id} value={d._id}>{d.title}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700"
          >
            <Plus size={16} /> Schedule Slot
          </button>
        </div>
      </div>

      <InterviewCalendar interviews={interviews} />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Schedule Interview Slot</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSchedule} className="mt-4 space-y-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Candidate *</span>
                <select
                  required
                  value={form.applicationId}
                  onChange={(e) => handleSelectApplication(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                >
                  <option value="">Select enrolled candidate...</option>
                  {applications.map((a) => {
                    const name = a.studentId?.user?.name || `${a.studentId?.user?.firstName || ''} ${a.studentId?.user?.lastName || ''}`.trim() || 'Candidate';
                    return (
                      <option key={a._id} value={a._id}>
                        {name} ({a.studentId?.department || 'General'} · {a.stage})
                      </option>
                    );
                  })}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Round Type</span>
                  <select
                    value={form.roundType}
                    onChange={(e) => setForm({ ...form, roundType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="pre_placement_talk">Pre-Placement Talk</option>
                    <option value="aptitude_test">Aptitude Test</option>
                    <option value="technical_panel">Technical Panel</option>
                    <option value="hr_interview">HR Interview</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Panel Name</span>
                  <input
                    value={form.panelName}
                    onChange={(e) => setForm({ ...form, panelName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Date & Time *</span>
                  <input
                    required
                    type="datetime-local"
                    value={form.scheduledAt}
                    onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Duration (min)</span>
                  <input
                    type="number"
                    min="15"
                    step="15"
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={scheduling}
                className="w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {scheduling ? 'Checking clashes...' : 'Confirm Interview Slot'}
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
