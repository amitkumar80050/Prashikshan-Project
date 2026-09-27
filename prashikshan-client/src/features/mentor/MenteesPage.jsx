import { useState } from 'react';
import { useGetMyMenteesQuery } from './mentorApi';
import DataTable from '../../components/DataTable';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { useScheduleSessionMutation } from './mentorApi';

export default function MenteesPage() {
  const { data: mentees = [], isLoading } = useGetMyMenteesQuery();
  const [selectedMentee, setSelectedMentee] = useState(null);
  const [scheduleSession, { isLoading: isScheduling }] = useScheduleSessionMutation();
  const [scheduledAt, setScheduledAt] = useState('');
  const [agenda, setAgenda] = useState('');

  const columns = [
    { key: 'name', label: 'Name', render: (row) => `${row.firstName || ''} ${row.lastName || ''}`.trim() || row.email },
    { key: 'rollNumber', label: 'Roll number' },
    { key: 'department', label: 'Department' },
    { key: 'cgpa', label: 'CGPA' },
    {
      key: 'placementStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.placementStatus} />,
    },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <Button variant="outline" onClick={() => setSelectedMentee(row)}>
          Schedule session
        </Button>
      ),
    },
  ];

  const handleSchedule = async () => {
    await scheduleSession({ studentId: selectedMentee._id, scheduledAt, agenda }).unwrap();
    setSelectedMentee(null);
    setScheduledAt('');
    setAgenda('');
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">My Mentees</h1>
      <DataTable columns={columns} rows={mentees} isLoading={isLoading} />

      <Modal open={!!selectedMentee} onClose={() => setSelectedMentee(null)} title="Schedule a session">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-700">Date & time</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-700">Agenda (optional)</label>
            <textarea
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              rows={3}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
          </div>
          <Button variant="accent" className="w-full" disabled={!scheduledAt || isScheduling} onClick={handleSchedule}>
            {isScheduling ? 'Scheduling…' : 'Schedule session'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
