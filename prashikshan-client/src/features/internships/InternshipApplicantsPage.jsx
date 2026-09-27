import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useListApplicationsForPostingQuery, useUpdateApplicationStatusMutation } from './internshipsApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

const NEXT_ACTIONS = {
  applied: [{ label: 'Shortlist', status: 'shortlisted' }, { label: 'Reject', status: 'rejected' }],
  shortlisted: [{ label: 'Move to interview', status: 'interviewing' }, { label: 'Reject', status: 'rejected' }],
  interviewing: [{ label: 'Select', status: 'selected' }, { label: 'Reject', status: 'rejected' }],
};

export default function InternshipApplicantsPage() {
  const { internshipId } = useParams();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useListApplicationsForPostingQuery({ id: internshipId, page, limit: 10 });
  const [updateStatus] = useUpdateApplicationStatusMutation();

  const applications = data?.data || [];

  const columns = [
    {
      key: 'student',
      label: 'Student',
      render: (row) => (row.student?.user ? `${row.student.user.firstName} ${row.student.user.lastName}` : '—'),
    },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'resumeUrl',
      label: 'Resume',
      render: (row) =>
        row.resumeUrl ? (
          <a href={row.resumeUrl} target="_blank" rel="noreferrer" className="text-ink-500 underline">
            View
          </a>
        ) : (
          '—'
        ),
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <div className="flex gap-2">
          {(NEXT_ACTIONS[row.status] || []).map((action) => (
            <Button
              key={action.status}
              variant={action.status === 'rejected' ? 'ghost' : 'outline'}
              onClick={() => updateStatus({ applicationId: row._id, status: action.status })}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Applicants</h1>
      <DataTable columns={columns} rows={applications} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />
    </div>
  );
}
