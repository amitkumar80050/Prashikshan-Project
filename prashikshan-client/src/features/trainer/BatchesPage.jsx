import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useGetBatchesQuery, useCreateBatchMutation, useGetMyCoursesQuery } from './trainerApi';
import DataTable from '../../components/DataTable';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import BatchDetail from './BatchDetail';

export default function BatchesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetBatchesQuery({ page, limit: 10 });
  const { data: coursesData } = useGetMyCoursesQuery({ limit: 100 });
  const [createBatch, { isLoading: isCreating }] = useCreateBatchMutation();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState(null);

  const columns = [
    {
      key: 'name',
      label: 'Batch name',
      render: (row) => (
        <button type="button" onClick={() => setSelectedBatchId(row._id)} className="font-medium text-ink-900 hover:underline">
          {row.name}
        </button>
      ),
    },
    { key: 'studentIds', label: 'Students', render: (row) => row.studentIds?.length || 0 },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'startDate', label: 'Start', render: (row) => (row.startDate ? new Date(row.startDate).toLocaleDateString() : '—') },
  ];

  const handleCreate = async (e) => {
    e.preventDefault();
    await createBatch({ courseId, name, startDate, endDate }).unwrap();
    setOpen(false);
    setName('');
    setStartDate('');
    setEndDate('');
  };

  if (selectedBatchId) {
    return <BatchDetail batchId={selectedBatchId} onBack={() => setSelectedBatchId(null)} />;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Batches</h1>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New batch
        </Button>
      </div>

      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />

      <Modal open={open} onClose={() => setOpen(false)} title="Create batch">
        <form onSubmit={handleCreate} className="space-y-4">
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          >
            <option value="">Select a course…</option>
            {(coursesData?.items || []).map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Batch name (e.g. Batch A - July 2026)"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
          </div>
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Creating…' : 'Create batch'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}