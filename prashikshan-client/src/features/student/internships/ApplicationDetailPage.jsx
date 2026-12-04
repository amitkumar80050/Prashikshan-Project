import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  useListDailyLogsQuery,
  useSubmitDailyLogMutation,
  useListMyApplicationsQuery,
  useListWeeklyReportsQuery,
  useSubmitWeeklyReportMutation,
  useGetAttendanceSummaryQuery,
  useGetOfferQuery,
  useRespondToOfferMutation,
  useGetEvaluationQuery,
  useGetTimelineQuery,
  useListTrackingTasksQuery,
  useAddTrackingTaskMutation,
  useUpdateTrackingTaskMutation,
} from '../../internships/internshipsApi';
import { useSummarizeWeeklyLogsMutation } from '../../ai/aiApi';
import StatusTimeline from '../../../components/internships/StatusTimeline';
import DiaryEditor from '../../../components/tracking/DiaryEditor';
import AttendanceGrid from '../../../components/tracking/AttendanceGrid';
import EvaluationCard from '../../../components/tracking/EvaluationCard';
import Button from '../../../components/Button';
import StatusBadge from '../../../components/StatusBadge';
import { Sparkles, CheckSquare, Plus } from 'lucide-react';

const TABS = ['logs', 'reports', 'attendance', 'tasks', 'offer', 'evaluation', 'timeline'];
const STATUS_PROGRESS = ['applied', 'shortlisted', 'interviewing', 'offered', 'ongoing', 'completed'];

export default function ApplicationDetailPage() {
  const { applicationId } = useParams();
  const [tab, setTab] = useState('logs');
  const { data: applicationsResponse, isLoading: applicationsLoading } = useListMyApplicationsQuery();
  const applications = applicationsResponse?.data || applicationsResponse || [];
  const application = applications.find((item) => item._id === applicationId) || null;
  const applicationExists = !!application;
  const childQueryOptions = { skip: applicationsLoading || !applicationExists };

  const { data: logsResponse, isError: logsError } = useListDailyLogsQuery(applicationId, childQueryOptions);
  const [submitLog, { isLoading: submittingLog }] = useSubmitDailyLogMutation();
  const [logForm, setLogForm] = useState({ date: '', tasksCompleted: '', learnings: '', hoursWorked: '' });

  const { data: reportsResponse } = useListWeeklyReportsQuery(applicationId, childQueryOptions);
  const [submitReport, { isLoading: submittingReport }] = useSubmitWeeklyReportMutation();
  const [reportForm, setReportForm] = useState({ weekNumber: '', startDate: '', endDate: '', summary: '' });

  const { data: attendanceResponse } = useGetAttendanceSummaryQuery(applicationId, childQueryOptions);

  const { data: offerData, isLoading: offerLoading } = useGetOfferQuery(applicationId, {
    skip: childQueryOptions.skip || tab !== 'offer',
  });
  const [respondToOffer, { isLoading: responding }] = useRespondToOfferMutation();

  const { data: evaluationData } = useGetEvaluationQuery(applicationId, {
    skip: childQueryOptions.skip || tab !== 'evaluation',
  });

  const { data: timelineData } = useGetTimelineQuery(applicationId, {
    skip: childQueryOptions.skip || tab !== 'timeline',
  });

  const { data: tasksRes } = useListTrackingTasksQuery(applicationId, {
    skip: childQueryOptions.skip || tab !== 'tasks',
  });
  const [addTask, { isLoading: addingTask }] = useAddTrackingTaskMutation();
  const [updateTask] = useUpdateTrackingTaskMutation();
  const [taskTitle, setTaskTitle] = useState('');
  const [summarizeWeek, { isLoading: summarizing }] = useSummarizeWeeklyLogsMutation();

  const handleLogSubmit = async (payload) => {
    await submitLog({ applicationId, ...payload }).unwrap();
  };

  const handleAiDraftReport = async () => {
    const res = await summarizeWeek({ logs, weekNumber: reportForm.weekNumber }).unwrap().catch(() => null);
    if (res?.data?.summary) {
      setReportForm((prev) => ({ ...prev, summary: res.data.summary }));
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await addTask({ applicationId, title: taskTitle.trim(), status: 'todo' }).unwrap();
    setTaskTitle('');
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    await submitReport({ applicationId, ...reportForm, weekNumber: Number(reportForm.weekNumber) }).unwrap();
    setReportForm({ weekNumber: '', startDate: '', endDate: '', summary: '' });
  };

  const handleOfferResponse = async (decision) => {
    await respondToOffer({ applicationId, decision }).unwrap();
  };

  const logs = logsResponse?.data || logsResponse || [];
  const reports = reportsResponse?.data || reportsResponse || [];
  const attendance = attendanceResponse?.data || attendanceResponse;
  const evaluation = evaluationData?.data || evaluationData;
  const offer = offerData?.data || offerData;
  const timeline = timelineData?.data || timelineData || [];
  const currentIndex = STATUS_PROGRESS.indexOf(application?.status || 'applied');
  const progress = Math.max(12, ((currentIndex + 1) / STATUS_PROGRESS.length) * 100);

  if (applicationsLoading) return <p className="text-sm text-ink-500">Loading application…</p>;
  if (!applicationExists) {
    return <p className="text-sm text-red-600">This application is no longer available. Return to My Applications and choose an active application.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-teal-800 p-5 text-white shadow-xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-teal-100">internship tracking</p>
            <h1 className="mt-1 text-2xl font-semibold">{application.internship?.title || 'Internship application'}</h1>
            <p className="mt-1 text-sm text-slate-200">{application.company?.name || application.internship?.company?.name || 'Company'}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={application.status} />
          </div>
        </div>

        <div className="mt-5">
          <StatusTimeline currentStatus={application?.status} />
        </div>
      </div>

      <div className="mb-4 flex gap-4 overflow-x-auto border-b border-ink-100 text-sm dark:border-ink-800">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 capitalize ${
              tab === t ? 'border-ink-900 font-medium dark:border-white' : 'border-transparent text-ink-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'logs' && (
        <div className="space-y-5">
          <DiaryEditor onSubmit={handleLogSubmit} isSubmitting={submittingLog} />

          <div className="space-y-2">
            {logsError && <p className="text-sm text-red-600">Unable to load daily logs for this application.</p>}
            {logs.map((log) => (
              <div key={log._id} className="rounded-card border border-ink-100 bg-white p-3 text-sm dark:border-ink-800 dark:bg-ink-900">
                <div className="flex justify-between gap-3">
                  <span className="font-medium">{new Date(log.date).toLocaleDateString()} · {log.hoursWorked || 0}h</span>
                  <span className={log.mentorApproved ? 'text-green-600 font-semibold' : 'text-ink-400'}>
                    {log.mentorApproved ? 'Approved' : 'Pending review'}
                  </span>
                </div>
                <p className="mt-1 text-ink-600 dark:text-ink-300">{log.tasksCompleted}</p>
                {log.learnings && <p className="mt-1 text-xs text-ink-400">Learnings: {log.learnings}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div>
          <form onSubmit={handleReportSubmit} className="mb-6 space-y-3 rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Submit weekly report</h3>
              <Button type="button" variant="outline" size="sm" icon={Sparkles} loading={summarizing} onClick={handleAiDraftReport}>
                AI Draft from Logs
              </Button>
            </div>
            <input type="number" placeholder="Week number" required value={reportForm.weekNumber}
              onChange={(e) => setReportForm((f) => ({ ...f, weekNumber: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            <div className="flex gap-3">
              <input type="date" required value={reportForm.startDate}
                onChange={(e) => setReportForm((f) => ({ ...f, startDate: e.target.value }))}
                className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
              <input type="date" required value={reportForm.endDate}
                onChange={(e) => setReportForm((f) => ({ ...f, endDate: e.target.value }))}
                className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            </div>
            <textarea placeholder="Summary" required rows={3} value={reportForm.summary}
              onChange={(e) => setReportForm((f) => ({ ...f, summary: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            <Button type="submit" variant="accent" disabled={submittingReport}>
              {submittingReport ? 'Saving…' : 'Submit report'}
            </Button>
          </form>

          <div className="space-y-2">
            {reports.map((r) => (
              <div key={r._id} className="rounded-card border border-ink-100 bg-white p-3 text-sm dark:border-ink-800 dark:bg-ink-900">
                <div className="flex justify-between">
                  <span className="font-medium">Week {r.weekNumber}</span>
                  <span className="capitalize text-ink-400">{r.status}</span>
                </div>
                <p className="mt-1 text-ink-600 dark:text-ink-300">{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
          <AttendanceGrid
            records={attendance?.records || []}
            summary={{
              attendanceRate: attendance?.percentage ?? 0,
              presentDays: attendance?.present ?? 0,
              absentDays: attendance?.absent ?? 0,
              totalDays: attendance?.total ?? 0,
            }}
          />
        </div>
      )}

      {tab === 'tasks' && (
        <div className="space-y-4">
          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add deliverable or milestone task…"
              className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
            <Button type="submit" variant="primary" size="sm" icon={Plus} loading={addingTask}>
              Add Task
            </Button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { id: 'todo', label: 'To Do' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'under_review', label: 'Under Review' },
              { id: 'completed', label: 'Completed' },
            ].map((col) => {
              const colTasks = (tasksRes?.data || []).filter((tk) => tk.status === col.id);
              return (
                <div key={col.id} className="rounded-2xl border border-ink-100 bg-ink-50/60 p-3 dark:border-ink-800 dark:bg-ink-950/40">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold text-ink-700 dark:text-ink-300">
                    <span className="flex items-center gap-1"><CheckSquare size={13} /> {col.label}</span>
                    <span>{colTasks.length}</span>
                  </div>
                  <div className="space-y-2">
                    {colTasks.map((tk) => (
                      <div key={tk._id} className="rounded-xl border border-ink-100 bg-white p-2.5 text-xs shadow-xs dark:border-ink-800 dark:bg-ink-900">
                        <p className="font-medium text-ink-900 dark:text-white">{tk.title}</p>
                        <select
                          value={tk.status}
                          onChange={(e) => updateTask({ applicationId, taskId: tk._id, status: e.target.value })}
                          className="mt-2 w-full rounded border border-ink-200 bg-ink-50 px-2 py-1 text-[11px] dark:border-ink-700 dark:bg-ink-800"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="under_review">Under Review</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'offer' && (
        <div className="rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
          {offerLoading && <p className="text-sm text-ink-400">Loading…</p>}
          {!offerLoading && !offer && <p className="text-sm text-ink-400">No offer letter has been issued yet.</p>}
          {offer && (
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-ink-400">Position</p>
                <p className="font-medium">{offer.position}</p>
              </div>
              {offer.stipend?.amount && (
                <div>
                  <p className="text-ink-400">Stipend</p>
                  <p className="font-medium">₹{offer.stipend.amount}/month</p>
                </div>
              )}
              <div>
                <p className="text-ink-400">Start date</p>
                <p className="font-medium">{new Date(offer.startDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-ink-400">Respond by</p>
                <p className="font-medium">{new Date(offer.joiningDeadline).toLocaleDateString()}</p>
              </div>
              {offer.terms && (
                <div>
                  <p className="text-ink-400">Terms</p>
                  <p>{offer.terms}</p>
                </div>
              )}
              <div>
                <p className="text-ink-400">Status</p>
                <p className="font-medium capitalize">{offer.status}</p>
              </div>

              {offer.status === 'pending' && (
                <div className="flex gap-3 pt-2">
                  <Button variant="accent" disabled={responding} onClick={() => handleOfferResponse('accept')}>
                    {responding ? 'Submitting…' : 'Accept offer'}
                  </Button>
                  <Button variant="ghost" disabled={responding} onClick={() => handleOfferResponse('reject')}>
                    Decline
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'evaluation' && (
        <EvaluationCard
          mentorEvaluation={evaluation?.mentorEvaluation}
          companyFeedback={evaluation?.companyFeedback}
          certificateId={application?.certificateId}
          status={application?.status}
        />
      )}

      {tab === 'timeline' && (
        <div className="space-y-3">
          {timeline.length === 0 && <p className="text-sm text-ink-400">No timeline events yet.</p>}
          {timeline.map((event, i) => (
            <div key={i} className="flex gap-3 border-l-2 border-ink-100 pl-4 dark:border-ink-800">
              <div>
                <p className="text-sm font-medium capitalize">{event.status.replace('_', ' ')}</p>
                <p className="text-xs text-ink-400">
                  {new Date(event.changedAt).toLocaleString()}
                  {event.changedBy?.firstName && ` · by ${event.changedBy.firstName} ${event.changedBy.lastName}`}
                </p>
                {event.note && <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">{event.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
