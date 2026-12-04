import { useState } from 'react';
import { useGetMyJobApplicationsQuery, useRespondToOfferMutation, useSubmitRecruitmentAssessmentMutation } from './jobApi';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

const STATUS_FILTERS = ['all', 'applied', 'under_review', 'shortlisted', 'interview_scheduled', 'interview_completed', 'offered', 'offer_accepted', 'rejected'];

/**
 * Loads the authenticated student's own applications from the dedicated
 * ownership-scoped endpoint.
 */
export default function MyJobApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const { data, isLoading, isError, refetch } = useGetMyJobApplicationsQuery();
  const [respondToOffer, { isLoading: isResponding }] = useRespondToOfferMutation();
  const [submitAssessment, { isLoading: isSubmittingAssessment }] = useSubmitRecruitmentAssessmentMutation();
  const [offerError, setOfferError] = useState('');
  const [assessmentError, setAssessmentError] = useState('');
  const [assessmentResponses, setAssessmentResponses] = useState({});

  if (isLoading) return <p className="text-ink-500">Loading your applications…</p>;

  const applications = data?.data || [];
  const filteredApplications = statusFilter === 'all'
    ? applications
    : applications.filter((application) => application.status === statusFilter);

  const handleOfferResponse = async (applicationId, response) => {
    setOfferError('');
    try {
      await respondToOffer({ applicationId, response }).unwrap();
    } catch (error) {
      setOfferError(error.data?.message || 'Could not record your offer response. Please retry.');
    }
  };

  const handleAssessmentSubmit = async (event, applicationId) => {
    event.preventDefault();
    setAssessmentError('');
    try {
      await submitAssessment({ applicationId, ...assessmentResponses[applicationId] }).unwrap();
      setAssessmentResponses((current) => ({ ...current, [applicationId]: { submissionUrl: '', submissionText: '' } }));
    } catch (error) {
      setAssessmentError(error.data?.message || 'Could not submit assessment. Please retry.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-white to-cyan-50 p-5 dark:from-amber-950/20 dark:via-ink-900 dark:to-cyan-950/20">
        <p className="text-xs uppercase tracking-[0.2em] text-ink-400">recruitment tracker</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900 dark:text-white">My Job Applications</h1>
        <p className="mt-1 text-sm text-ink-500">{applications.length} application{applications.length === 1 ? '' : 's'} in your pipeline</p>
      </div>
      {isError && <p role="alert" className="mb-4 text-sm text-red-600">Could not load applications. <button type="button" onClick={refetch} className="underline">Retry</button></p>}
        {offerError && <p role="alert" className="mb-4 text-sm text-red-600">{offerError}</p>}
          {assessmentError && <p role="alert" className="mb-4 text-sm text-red-600">{assessmentError}</p>}
          {offerError && <p role="alert" className="mb-4 text-sm text-red-600">{offerError}</p>}
        {isError && <p role="alert" className="mb-4 text-sm text-red-600">Could not load applications. <button type="button" onClick={refetch} className="underline">Retry</button></p>}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((status) => {
          const count = status === 'all' ? applications.length : applications.filter((application) => application.status === status).length;
          return <button key={status} type="button" onClick={() => setStatusFilter(status)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium capitalize ${statusFilter === status ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600 hover:bg-ink-200'}`}>{status.replaceAll('_', ' ')} ({count})</button>;
        })}
      </div>
      <div className="space-y-3">
        {filteredApplications.map((app) => (
          <div key={app._id} className="rounded-card border border-ink-100 bg-paper p-4 shadow-card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-ink-900">{app.jobId?.title || 'Job posting'}</p>
                <p className="text-sm text-ink-500">{app.jobId?.company?.name || 'Hiring company'}</p>
                <p className="mt-1 text-xs text-ink-400">Applied {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'date unavailable'}</p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            {app.statusHistory?.length > 0 && (
              <div className="mt-3 border-t border-ink-100 pt-3">
                <p className="mb-2 text-xs font-medium text-ink-500">Application activity</p>
                <div className="flex flex-wrap gap-2">
                  {app.statusHistory.slice(-4).map((event, index) => (
                    <span key={`${event.status}-${index}`} className="rounded-full bg-ink-50 px-2.5 py-1 text-[10px] capitalize text-ink-600">
                      {event.status.replaceAll('_', ' ')} · {new Date(event.changedAt).toLocaleDateString()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {app.recruitmentAssessment?.status === 'assigned' && (
              <form onSubmit={(event) => handleAssessmentSubmit(event, app._id)} className="mt-4 space-y-3 border-t border-ink-100 pt-3">
                <div>
                  <h3 className="text-sm font-semibold text-ink-900">{app.recruitmentAssessment.title}</h3>
                  <p className="mt-1 whitespace-pre-wrap text-xs text-ink-600">{app.recruitmentAssessment.instructions}</p>
                  <p className="mt-1 text-[11px] text-ink-400">Due {new Date(app.recruitmentAssessment.dueAt).toLocaleString()}</p>
                </div>
                <input
                  type="url"
                  value={assessmentResponses[app._id]?.submissionUrl || ''}
                  onChange={(event) => setAssessmentResponses((current) => ({ ...current, [app._id]: { ...current[app._id], submissionUrl: event.target.value } }))}
                  placeholder="Submission link (https://…)"
                  className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm"
                />
                <textarea
                  value={assessmentResponses[app._id]?.submissionText || ''}
                  onChange={(event) => setAssessmentResponses((current) => ({ ...current, [app._id]: { ...current[app._id], submissionText: event.target.value } }))}
                  placeholder="Or submit your written response"
                  rows={3}
                  className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm"
                />
                <Button type="submit" variant="accent" disabled={isSubmittingAssessment || (!assessmentResponses[app._id]?.submissionUrl && !assessmentResponses[app._id]?.submissionText?.trim())}>
                  {isSubmittingAssessment ? 'Submitting…' : 'Submit assessment'}
                </Button>
              </form>
            )}

            {app.status === 'offered' && (
              <div className="mt-3 flex gap-2 border-t border-ink-100 pt-3">
                <p className="mr-auto text-sm text-ink-700">
                  Offer: ₹{app.offerDetails?.salary?.toLocaleString()} · Joining{' '}
                  {app.offerDetails?.joiningDate ? new Date(app.offerDetails.joiningDate).toLocaleDateString() : '—'}
                </p>
                <Button
                  variant="accent"
                  disabled={isResponding}
                  onClick={() => handleOfferResponse(app._id, 'accept')}
                >
                  Accept
                </Button>
                <Button
                  variant="ghost"
                  disabled={isResponding}
                  onClick={() => handleOfferResponse(app._id, 'decline')}
                >
                  Decline
                </Button>
              </div>
            )}
          </div>
        ))}
        {filteredApplications.length === 0 && <p className="text-sm text-ink-500">{applications.length === 0 ? "You haven't applied to any jobs yet." : 'No applications match this status.'}</p>}
      </div>
    </div>
  );
}
