import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  useListDailyLogsQuery, useSubmitDailyLogMutation,
  useListMyApplicationsQuery,
  useListWeeklyReportsQuery, useSubmitWeeklyReportMutation,
  useGetAttendanceSummaryQuery,
  useGetOfferQuery, useRespondToOfferMutation,
  useGetEvaluationQuery, useGetTimelineQuery,
} from '../../internships/internshipsApi';
import Button from '../../../components/Button';

const TABS = ['logs', 'reports', 'attendance', 'offer', 'evaluation', 'timeline'];

export default function ApplicationDetailPage() {
  const { applicationId } = useParams();
  const [tab, setTab] = useState('logs');
  const { data: applicationsResponse, isLoading: applicationsLoading } = useListMyApplicationsQuery();
  const applications = applicationsResponse?.data || applicationsResponse || [];
  const applicationExists = applications.some((application) => application._id === applicationId);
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

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    await submitLog({ applicationId, ...logForm }).unwrap();
    setLogForm({ date: '', tasksCompleted: '', learnings: '', hoursWorked: '' });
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

  if (applicationsLoading) return <p className="text-sm text-ink-500">Loading application…</p>;
  if (!applicationExists) {
    return <p className="text-sm text-red-600">This application is no longer available. Return to My Applications and choose an active application.</p>;
  }

  return (
    <div>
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
        <div>
          <form onSubmit={handleLogSubmit} className="mb-6 space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
            <h3 className="text-sm font-semibold">Submit today&apos;s log</h3>
            <input type="date" required value={logForm.date} onChange={(e) => setLogForm((f) => ({ ...f, date: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            <textarea placeholder="Tasks completed" required rows={2} value={logForm.tasksCompleted}
              onChange={(e) => setLogForm((f) => ({ ...f, tasksCompleted: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            <textarea placeholder="Learnings (optional)" rows={2} value={logForm.learnings}
              onChange={(e) => setLogForm((f) => ({ ...f, learnings: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            <input type="number" placeholder="Hours worked" value={logForm.hoursWorked}
              onChange={(e) => setLogForm((f) => ({ ...f, hoursWorked: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
            <Button type="submit" variant="accent" disabled={submittingLog}>
              {submittingLog ? 'Saving…' : 'Submit log'}
            </Button>
          </form>

          <div className="space-y-2">
            {logsError && <p className="text-sm text-red-600">Unable to load daily logs for this application.</p>}
            {logs.map((log) => (
              <div key={log._id} className="rounded-card border border-ink-100 p-3 text-sm dark:border-ink-800">
                <div className="flex justify-between">
                  <span className="font-medium">{new Date(log.date).toLocaleDateString()}</span>
                  <span className={log.mentorApproved ? 'text-green-600' : 'text-ink-400'}>
                    {log.mentorApproved ? 'Approved' : 'Pending review'}
                  </span>
                </div>
                <p className="mt-1 text-ink-600 dark:text-ink-300">{log.tasksCompleted}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div>
          <form onSubmit={handleReportSubmit} className="mb-6 space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
            <h3 className="text-sm font-semibold">Submit weekly report</h3>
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
              <div key={r._id} className="rounded-card border border-ink-100 p-3 text-sm dark:border-ink-800">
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

      {tab === 'attendance' && attendance && (
        <div className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <div className="mb-2 text-3xl font-semibold">{attendance.percentage}%</div>
          <p className="text-sm text-ink-400">
            {attendance.present} present · {attendance.absent} absent · {attendance.total} total days
          </p>
        </div>
      )}

      {tab === 'offer' && (
        <div className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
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
        <div className="space-y-4">
          <div className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
            <h3 className="mb-2 text-sm font-semibold">Mentor evaluation</h3>
            {evaluation?.mentorEvaluation?.rating ? (
              <div className="text-sm">
                <p className="mb-1 font-medium">Rating: {evaluation.mentorEvaluation.rating} / 5</p>
                <p className="text-ink-600 dark:text-ink-300">{evaluation.mentorEvaluation.comments}</p>
              </div>
            ) : (
              <p className="text-sm text-ink-400">Not yet evaluated by your mentor.</p>
            )}
          </div>

          <div className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
            <h3 className="mb-2 text-sm font-semibold">Company feedback</h3>
            {evaluation?.companyFeedback?.rating ? (
              <div className="text-sm">
                <p className="mb-1 font-medium">Rating: {evaluation.companyFeedback.rating} / 5</p>
                <p className="text-ink-600 dark:text-ink-300">{evaluation.companyFeedback.comments}</p>
              </div>
            ) : (
              <p className="text-sm text-ink-400">No company feedback submitted yet.</p>
            )}
          </div>
        </div>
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
