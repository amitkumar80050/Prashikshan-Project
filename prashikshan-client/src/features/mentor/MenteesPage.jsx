import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ClipboardList, MessageSquare, TrendingUp, X } from 'lucide-react';
import {
  useGetMyMenteesQuery,
  useGetMentorRequestsQuery,
  useRespondToMentorRequestMutation,
  useScheduleSessionMutation,
  useCreateMentorshipAssignmentMutation,
  useGetMenteeProgressQuery,
} from './mentorApi';
import DataTable from '../../components/DataTable';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import SessionModal from '../../components/mentor/SessionModal';
import ProgressTimeline from '../../components/mentor/ProgressTimeline';
import Toast from '../../components/Toast';

export default function MenteesPage() {
  const { data: mentees = [], isLoading } = useGetMyMenteesQuery();
  const { data: requestResponse } = useGetMentorRequestsQuery();
  const requests = (requestResponse || []).filter((item) => item.status === 'pending');

  const [respond, { isLoading: responding }] = useRespondToMentorRequestMutation();
  const [scheduleSession, { isLoading: isScheduling }] = useScheduleSessionMutation();
  const [createAssignment, { isLoading: assigning }] = useCreateMentorshipAssignmentMutation();

  const [selectedMentee, setSelectedMentee] = useState(null);
  const [sessionError, setSessionError] = useState('');
  const [taskMentee, setTaskMentee] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', category: 'milestone', dueDate: '' });
  const [progressMentee, setProgressMentee] = useState(null);
  const [toast, setToast] = useState(null);

  const { data: progressData, isLoading: loadingProgress } = useGetMenteeProgressQuery(
    progressMentee?._id,
    { skip: !progressMentee }
  );

  const columns = [
    { key: 'name', label: 'Name', render: (row) => `${row.firstName || ''} ${row.lastName || ''}`.trim() || row.email },
    { key: 'email', label: 'Email' },
    { key: 'assignedAt', label: 'Since', render: (row) => (row.assignedAt ? new Date(row.assignedAt).toLocaleDateString() : '—') },
    { key: 'placementStatus', label: 'Status', render: () => <StatusBadge status="active" /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button variant="outline" onClick={() => { setSessionError(''); setSelectedMentee(row); }}>
            <Calendar size={13} /> Session
          </Button>
          <Button variant="outline" onClick={() => setTaskMentee(row)}>
            <ClipboardList size={13} /> Assign Task
          </Button>
          <Button variant="outline" onClick={() => setProgressMentee(row)}>
            <TrendingUp size={13} /> Progress
          </Button>
          <Link
            to="/chat"
            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50"
          >
            <MessageSquare size={13} /> Chat
          </Link>
        </div>
      ),
    },
  ];

  const handleSchedule = async ({ scheduledAt, durationMinutes, agenda }) => {
    setSessionError('');
    try {
      await scheduleSession({ menteeId: selectedMentee._id, scheduledAt, durationMinutes, agenda }).unwrap();
      setSelectedMentee(null);
      setToast({ message: 'Mentorship session scheduled', type: 'success' });
    } catch (err) {
      setSessionError(err?.data?.message || 'Could not schedule session');
    }
  };

  const handleAssignTask = async (e) => {
    e.preventDefault();
    try {
      await createAssignment({ menteeId: taskMentee._id, ...taskForm }).unwrap();
      setTaskMentee(null);
      setTaskForm({ title: '', description: '', category: 'milestone', dueDate: '' });
      setToast({ message: 'Assignment sent to mentee', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not assign task', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">My Mentees & Requests</h1>
        <p className="mt-1 text-sm text-ink-500">
          Review incoming mentorship requests, schedule sessions, assign milestones, and track longitudinal progress.
        </p>
      </div>

      {requests.length > 0 && (
        <section className="rounded-2xl border border-violet-200/80 bg-gradient-to-r from-violet-50 to-indigo-50 p-5 dark:border-violet-900/50 dark:from-violet-950/30 dark:to-indigo-950/20">
          <h2 className="mb-3 font-display text-lg font-semibold text-violet-950 dark:text-white">
            Pending Requests <span className="rounded-full bg-violet-200 px-2 py-0.5 text-xs text-violet-900">{requests.length}</span>
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {requests.map((request) => (
              <article key={request._id} className="rounded-xl bg-white p-4 shadow-sm dark:bg-ink-900">
                <p className="font-semibold text-ink-900 dark:text-white">
                  {request.student?.firstName} {request.student?.lastName}
                </p>
                <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{request.message || 'I would like your mentorship.'}</p>
                {request.goals?.length > 0 && (
                  <p className="mt-2 text-xs text-violet-700 dark:text-violet-300">Goals: {request.goals.join(' · ')}</p>
                )}
                <div className="mt-3 flex gap-2">
                  <Button variant="accent" disabled={responding} onClick={() => respond({ requestId: request._id, status: 'accepted' })}>
                    Accept
                  </Button>
                  <Button variant="ghost" disabled={responding} onClick={() => respond({ requestId: request._id, status: 'declined' })}>
                    Decline
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <DataTable columns={columns} rows={mentees} isLoading={isLoading} />

      <SessionModal
        open={Boolean(selectedMentee)}
        mode="book"
        errorMessage={sessionError}
        submitting={isScheduling}
        onClose={() => setSelectedMentee(null)}
        onSubmit={handleSchedule}
      />

      {/* Assign Task Modal */}
      {taskMentee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
                Assign Task to {taskMentee.firstName}
              </h2>
              <button type="button" onClick={() => setTaskMentee(null)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAssignTask} className="mt-4 space-y-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Task / Milestone Title *</span>
                <input
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Implement Rate Limiter System Design"
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Category</span>
                  <select
                    value={taskForm.category}
                    onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="milestone">Milestone</option>
                    <option value="coding_challenge">Coding Challenge</option>
                    <option value="case_study">Case Study</option>
                    <option value="resume_prep">Resume Prep</option>
                    <option value="mock_interview">Mock Interview</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Due Date</span>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Instructions</span>
                <textarea
                  rows={3}
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <button
                type="submit"
                disabled={assigning}
                className="w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {assigning ? 'Assigning...' : 'Assign Milestone'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mentee Longitudinal Progress Drawer */}
      {progressMentee && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/40 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4 dark:border-ink-800">
              <div>
                <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                  {progressMentee.firstName} {progressMentee.lastName} · Progress
                </h2>
                <p className="text-xs text-ink-400">Longitudinal sessions, assignments & feedback</p>
              </div>
              <button type="button" onClick={() => setProgressMentee(null)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {loadingProgress ? (
                <div className="h-32 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl bg-ink-50 p-3 dark:bg-ink-800">
                      <p className="text-lg font-bold text-ink-900 dark:text-white">{progressData?.summary?.completedSessions ?? 0}</p>
                      <p className="text-[11px] text-ink-500">Sessions Done</p>
                    </div>
                    <div className="rounded-xl bg-ink-50 p-3 dark:bg-ink-800">
                      <p className="text-lg font-bold text-ink-900 dark:text-white">{progressData?.summary?.completedAssignments ?? 0}</p>
                      <p className="text-[11px] text-ink-500">Tasks Done</p>
                    </div>
                    <div className="rounded-xl bg-ink-50 p-3 dark:bg-ink-800">
                      <p className="text-lg font-bold text-ink-900 dark:text-white">{progressData?.summary?.feedbackCount ?? 0}</p>
                      <p className="text-[11px] text-ink-500">Feedbacks</p>
                    </div>
                  </div>
                  <ProgressTimeline timeline={progressData?.timeline || []} />
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
