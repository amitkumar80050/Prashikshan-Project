import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useGetJobsQuery, useCreateJobMutation, useDeleteJobMutation, useGetPlacementStatsQuery } from '../company/jobApi';
import DataTable from '../../components/DataTable';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import DashboardCard from '../../components/DashboardCard';

export default function ManageJobsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetJobsQuery({ page, limit: 10 });
  const { data: statsData } = useGetPlacementStatsQuery();
  const [createJob, { isLoading: isCreating, error: createError }] = useCreateJobMutation();
  const [deleteJob] = useDeleteJobMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [applicationDeadline, setApplicationDeadline] = useState('');

  const rows = data?.data || [];
  const meta = data?.meta;
  const stats = statsData?.data;

  const columns = [
    {
      key: 'title',
      label: 'Title',
      render: (row) => (
        <Link to={`/jobs/${row._id}/applicants`} className="font-medium text-ink-900 hover:underline">
          {row.title}
        </Link>
      ),
    },
    { key: 'driveType', label: 'Type' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'openings', label: 'Openings' },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <Button variant="ghost" onClick={() => deleteJob(row._id)}>
          Delete
        </Button>
      ),
    },
  ];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createJob({
        title,
        description,
        skillsRequired: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
        applicationDeadline: applicationDeadline || undefined,
        status: 'open',
      }).unwrap();
      setOpen(false);
      setTitle('');
      setDescription('');
      setSkillsInput('');
      setApplicationDeadline('');
    } catch {
      // error is surfaced below via createError
    }
  };

  return (
    <div>
      {stats && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <DashboardCard label="Total jobs posted" value={stats.totalJobs} accent="ink" />
          <DashboardCard label="Total placed" value={stats.totalPlaced} accent="teal" />
          <DashboardCard label="Offer accepted" value={stats.byStatus?.offer_accepted || 0} accent="amber" />
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Job Postings</h1>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New job
        </Button>
      </div>

      <DataTable columns={columns} rows={rows} meta={meta} onPageChange={setPage} isLoading={isLoading} />

      <Modal open={open} onClose={() => setOpen(false)} title="Post a new job">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Job title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="Required skills (comma separated)"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            type="date"
            value={applicationDeadline}
            onChange={(e) => setApplicationDeadline(e.target.value)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          {createError && (
            <div className="text-sm text-red-600">
              <p>{createError.data?.message || 'Failed to post job.'}</p>
              {createError.data?.errors?.map((err, i) => (
                <p key={i} className="mt-1 text-xs">· {err.field || err.path}: {err.message || err.msg}</p>
              ))}
            </div>
          )}
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Posting…' : 'Post job'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
