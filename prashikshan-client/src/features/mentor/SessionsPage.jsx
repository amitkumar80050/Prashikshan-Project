import { useState } from 'react';
import { useGetMySessionsQuery, useCompleteSessionMutation, useCancelSessionMutation } from './mentorApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

export default function SessionsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetMySessionsQuery({ page, limit: 10 });
  const [completeSession] = useCompleteSessionMutation();
  const [cancelSession] = useCancelSessionMutation();
  const [notesSession, setNotesSession] = useState(null);
  const [notes, setNotes] = useState('');

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'studentId', label: 'Mentee', render: (row) => row.studentId?.rollNumber || row.studentId },
    { key: 'scheduledAt', label: 'When', render: (row) => new Date(row.scheduledAt).toLocaleString() },
    { key: 'mode', label: 'Mode' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: '',
      render: (row) =>
        row.status === 'scheduled' ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setNotesSession(row)}>
              Complete
            </Button>
            <Button variant="ghost" onClick={() => cancelSession(row._id)}>
              Cancel
            </Button>
          </div>
        ) : null,
    },
  ];

  const handleComplete = async () => {
    await completeSession({ sessionId: notesSession._id, status: 'completed', notes }).unwrap();
    setNotesSession(null);
    setNotes('');
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Mentorship Sessions</h1>
      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />

      <Modal open={!!notesSession} onClose={() => setNotesSession(null)} title="Complete session">
        <div className="space-y-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Session notes (optional)"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button variant="accent" className="w-full" onClick={handleComplete}>
            Mark as completed
          </Button>
        </div>
      </Modal>
    </div>
  );
}