import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import {
  useGetApplicationsForJobQuery,
  useRankApplicationsMutation,
  useUpdateApplicationStatusMutation,
  useIssueOfferMutation,
} from './jobApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import InterviewScheduler from './InterviewScheduler';

const NEXT_ACTIONS = {
  applied: [{ label: 'Review', status: 'under_review' }, { label: 'Shortlist', status: 'shortlisted' }, { label: 'Reject', status: 'rejected' }],
  under_review: [{ label: 'Shortlist', status: 'shortlisted' }, { label: 'Reject', status: 'rejected' }],
  shortlisted: [{ label: 'Schedule interview', action: 'interview' }],
  interview_scheduled: [{ label: 'Mark interview complete', status: 'interview_completed' }, { label: 'Reject', status: 'rejected' }],
  interview_completed: [{ label: 'Make offer', action: 'offer' }, { label: 'Reject', status: 'rejected' }],
};

export default function JobApplicantsPage() {
  const { jobId } = useParams();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetApplicationsForJobQuery({ jobId, page, limit: 10 });
  const [rankApplications, { isLoading: isRanking, error: rankError }] = useRankApplicationsMutation();
  const [updateStatus, { isLoading: isUpdating, error: statusError }] = useUpdateApplicationStatusMutation();
  const [issueOffer, { isLoading: isOffering, error: offerError }] = useIssueOfferMutation();

  const [interviewTarget, setInterviewTarget] = useState(null);
  const [offerTarget, setOfferTarget] = useState(null);
  const [salary, setSalary] = useState('');
  const [joiningDate, setJoiningDate] = useState('');

  const handleOffer = async (e) => {
    e.preventDefault();
    try {
      await issueOffer({ applicationId: offerTarget._id, salary: Number(salary), joiningDate }).unwrap();
      setOfferTarget(null);
      setSalary('');
      setJoiningDate('');
    } catch {
      // Mutation error is rendered above the applicants list.
    }
  };

  const columns = [
    { key: 'studentId', label: 'Candidate', render: (row) => `${row.studentId?.user?.firstName || ''} ${row.studentId?.user?.lastName || ''}`.trim() || row.studentId?.rollNumber || 'Candidate' },
    {
      key: 'aiRankScore',
      label: 'AI Match',
      render: (row) =>
        row.aiRankScore != null ? (
          <span className="flex items-center gap-1 text-teal-600">
            <Sparkles size={12} /> {row.aiRankScore}%
          </span>
        ) : (
          <span className="text-ink-300">—</span>
        ),
    },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex gap-2">
          {(NEXT_ACTIONS[row.status] || []).map((action) =>
            action.action === 'interview' ? (
              <Button key="interview" variant="outline" disabled={isUpdating} onClick={() => setInterviewTarget(row)}>
                {action.label}
              </Button>
            ) : action.action === 'offer' ? (
              <Button key="offer" variant="accent" disabled={isOffering} onClick={() => setOfferTarget(row)}>
                {action.label}
              </Button>
            ) : (
              <Button
                key={action.status}
                variant={action.status === 'rejected' ? 'ghost' : 'outline'}
                                disabled={isUpdating}
                onClick={() => updateStatus({ applicationId: row._id, status: action.status })}
              >
                {action.label}
              </Button>
            )
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Applicants</h1>
        <Button variant="outline" disabled={isRanking} onClick={() => rankApplications(jobId)}>
          <Sparkles size={16} /> {isRanking ? 'Ranking…' : 'Rank with AI'}
        </Button>
      </div>

      {(rankError || statusError || offerError) && <p role="alert" className="mb-3 text-sm text-red-600">{rankError?.data?.message || statusError?.data?.message || offerError?.data?.message || 'The recruitment action failed. Retry.'}</p>}

      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />

      <Modal open={!!interviewTarget} onClose={() => setInterviewTarget(null)} title="Schedule interview">
        {interviewTarget && (
          <InterviewScheduler
            targetType="Application"
            targetId={interviewTarget._id}
            onScheduled={() => {
              updateStatus({ applicationId: interviewTarget._id, status: 'interview_scheduled' });
              setInterviewTarget(null);
            }}
          />
        )}
      </Modal>

      <Modal open={!!offerTarget} onClose={() => setOfferTarget(null)} title="Issue offer letter">
        <form onSubmit={handleOffer} className="space-y-4">
          <input
            type="number"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            placeholder="Annual salary (₹)"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            type="date"
            value={joiningDate}
            onChange={(e) => setJoiningDate(e.target.value)}
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isOffering}>
            {isOffering ? 'Issuing…' : 'Issue offer'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}