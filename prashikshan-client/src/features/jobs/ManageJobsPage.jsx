import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Pencil, Plus, Rocket, Trash2 } from 'lucide-react';
import { useGetJobsQuery, useCreateJobMutation, useUpdateJobMutation, useDeleteJobMutation, useGetPlacementStatsQuery } from './jobApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import DashboardCard from '../../components/DashboardCard';

const EMPTY_FORM = {
  title: '',
  description: '',
  jobType: 'full-time',
  workMode: 'onsite',
  location: '',
  salaryMinLpa: '',
  salaryMaxLpa: '',
  experienceMin: '0',
  experienceMax: '0',
  minCGPA: '',
  openings: '1',
  skills: '',
  applicationDeadline: '',
};

export default function ManageJobsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useGetJobsQuery({ page, limit: 10 });
  const { data: statsData } = useGetPlacementStatsQuery();
  const [createJob, { isLoading: isCreating, error: createError }] = useCreateJobMutation();
  const [updateJob, { isLoading: isUpdating, error: updateError }] = useUpdateJobMutation();
  const [deleteJob, { isLoading: isDeleting, error: deleteError }] = useDeleteJobMutation();

  const [open, setOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const rows = data?.items || [];
  const meta = data?.meta;
  const stats = statsData?.data;

  const openNewForm = () => {
    setEditingJob(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEditForm = (job) => {
    setEditingJob(job);
    setForm({
      ...EMPTY_FORM,
      title: job.title || '',
      description: job.description || '',
      jobType: job.jobType || 'full-time',
      workMode: job.workMode || 'onsite',
      location: job.location || '',
      salaryMinLpa: job.salaryRange?.min != null ? String(job.salaryRange.min / 100000) : '',
      salaryMaxLpa: job.salaryRange?.max != null ? String(job.salaryRange.max / 100000) : '',
      experienceMin: String(job.experienceRequired?.min || 0),
      experienceMax: String(job.experienceRequired?.max || 0),
      minCGPA: job.eligibility?.minCGPA != null ? String(job.eligibility.minCGPA) : '',
      openings: String(job.openings || 1),
      skills: (job.skillsRequired || []).join(', '),
      applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().slice(0, 10) : '',
    });
    setOpen(true);
  };

  const toPayload = () => ({
    title: form.title.trim(),
    description: form.description.trim(),
    jobType: form.jobType,
    workMode: form.workMode,
    location: form.location.trim(),
    salaryRange: {
      min: form.salaryMinLpa === '' ? undefined : Math.round(Number(form.salaryMinLpa) * 100000),
      max: form.salaryMaxLpa === '' ? undefined : Math.round(Number(form.salaryMaxLpa) * 100000),
      currency: 'INR',
    },
    experienceRequired: { min: Number(form.experienceMin || 0), max: Number(form.experienceMax || 0) },
    eligibility: { minCGPA: form.minCGPA === '' ? undefined : Number(form.minCGPA) },
    openings: Number(form.openings),
    skillsRequired: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
    applicationDeadline: form.applicationDeadline ? new Date(`${form.applicationDeadline}T23:59:59`).toISOString() : undefined,
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = toPayload();
      if (editingJob) {
        await updateJob({ jobId: editingJob._id, ...payload }).unwrap();
      } else {
        await createJob({ ...payload, status: 'draft' }).unwrap();
      }
      setOpen(false);
      setEditingJob(null);
      setForm(EMPTY_FORM);
    } catch {
      // Mutation errors are rendered in the form.
    }
  };

  const changeStatus = async (job, status) => {
    try {
      await updateJob({ jobId: job._id, status }).unwrap();
    } catch {
      // Mutation errors are rendered above the posting list.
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
        <Button variant="accent" onClick={openNewForm}>
          <Plus size={16} /> New job
        </Button>
      </div>

      {(updateError || deleteError) && <p role="alert" className="mb-3 text-sm text-red-600">{updateError?.data?.message || deleteError?.data?.message || 'Could not update this job.'}</p>}
        {isError && <p role="alert" className="mb-3 text-sm text-red-600">Could not load postings. <button type="button" onClick={refetch} className="underline">Retry</button></p>}
        {(updateError || deleteError) && <p role="alert" className="mb-3 text-sm text-red-600">{updateError?.data?.message || deleteError?.data?.message || 'Could not update this job.'}</p>}
      <div className="space-y-3">
        {isLoading && <p className="text-sm text-ink-500">Loading postings…</p>}
        {!isLoading && rows.map((job) => (
          <div key={job._id} className="rounded-card border border-ink-100 bg-paper p-4 shadow-card transition hover:border-ink-300">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-xs text-ink-500"><Briefcase size={13} /> {job.jobType?.replace('-', ' ') || 'Full-time'} · {job.workMode || 'onsite'}</div>
                <Link to={`/jobs/${job._id}/applicants`} className="font-display text-lg font-semibold text-ink-900 hover:underline">{job.title}</Link>
                <p className="mt-1 text-xs text-ink-500">{job.location || 'Location flexible'} · {job.openings || 1} opening{job.openings === 1 ? '' : 's'} · deadline {job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : 'not set'}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={job.status} />
                <Link to={`/jobs/${job._id}/applicants`} className="rounded-card border border-ink-100 px-3 py-2 text-xs font-medium hover:bg-ink-50">Applicants</Link>
                <Button variant="outline" onClick={() => openEditForm(job)}><Pencil size={14} /> Edit</Button>
                {job.status !== 'open' && <Button variant="accent" disabled={isUpdating} onClick={() => changeStatus(job, 'open')}><Rocket size={14} /> Publish</Button>}
                {job.status === 'open' && <Button variant="outline" disabled={isUpdating} onClick={() => changeStatus(job, 'closed')}>Close</Button>}
                <Button variant="ghost" disabled={isDeleting} onClick={() => window.confirm(`Delete "${job.title}"?`) && deleteJob(job._id)} aria-label={`Delete ${job.title}`}><Trash2 size={15} /></Button>
              </div>
            </div>
          </div>
        ))}
        {!isLoading && !isError && rows.length === 0 && <p className="text-sm text-ink-500">No job postings yet. Create a draft to get started.</p>}
      </div>
      {meta?.totalPages > 1 && <div className="mt-5 flex items-center justify-between text-sm"><span>Page {page} of {meta.totalPages}</span><div className="flex gap-2"><Button variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</Button><Button variant="outline" disabled={page >= meta.totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button></div></div>}

      <Modal open={open} onClose={() => setOpen(false)} title={editingJob ? 'Edit job posting' : 'Create a job draft'}>
        <form onSubmit={handleCreate} className="max-h-[75vh] space-y-4 overflow-y-auto px-1">
          <input
            value={form.title}
            onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))}
            placeholder="Job title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <textarea
            value={form.description}
            onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))}
            placeholder="Description"
            rows={5}
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={form.jobType} onChange={(e) => setForm((current) => ({ ...current, jobType: e.target.value }))} className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm">
              <option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="remote">Remote role</option>
            </select>
            <select value={form.workMode} onChange={(e) => setForm((current) => ({ ...current, workMode: e.target.value }))} className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm">
              <option value="onsite">Onsite</option><option value="hybrid">Hybrid</option><option value="remote">Remote</option>
            </select>
          </div>
          <input value={form.location} onChange={(e) => setForm((current) => ({ ...current, location: e.target.value }))} placeholder="Location / city" className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-ink-500">Minimum salary (LPA)<input type="number" min="0" step="0.1" value={form.salaryMinLpa} onChange={(e) => setForm((current) => ({ ...current, salaryMinLpa: e.target.value }))} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label>
            <label className="text-xs text-ink-500">Maximum salary (LPA)<input type="number" min={form.salaryMinLpa || 0} step="0.1" value={form.salaryMaxLpa} onChange={(e) => setForm((current) => ({ ...current, salaryMaxLpa: e.target.value }))} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label>
            <label className="text-xs text-ink-500">Minimum experience (years)<input type="number" min="0" value={form.experienceMin} onChange={(e) => setForm((current) => ({ ...current, experienceMin: e.target.value }))} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label>
            <label className="text-xs text-ink-500">Maximum experience (years)<input type="number" min={form.experienceMin || 0} value={form.experienceMax} onChange={(e) => setForm((current) => ({ ...current, experienceMax: e.target.value }))} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-ink-500">Minimum CGPA<input type="number" min="0" max="10" step="0.1" value={form.minCGPA} onChange={(e) => setForm((current) => ({ ...current, minCGPA: e.target.value }))} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label>
            <label className="text-xs text-ink-500">Openings<input type="number" min="1" required value={form.openings} onChange={(e) => setForm((current) => ({ ...current, openings: e.target.value }))} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label>
          </div>
          <input value={form.skills} onChange={(e) => setForm((current) => ({ ...current, skills: e.target.value }))} placeholder="Required skills (comma separated)" className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm" />
          <input
            type="date"
            value={form.applicationDeadline}
            onChange={(e) => setForm((current) => ({ ...current, applicationDeadline: e.target.value }))}
            min={new Date().toISOString().slice(0, 10)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm"
          />
          {(createError || updateError) && (
            <div className="text-sm text-red-600">
              <p>{(createError || updateError).data?.message || 'Failed to save job.'}</p>
              {(createError || updateError).data?.errors?.map((err, i) => (
                <p key={i} className="mt-1 text-xs">· {err.field || err.path}: {err.message || err.msg}</p>
              ))}
            </div>
          )}
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating || isUpdating}>
            {isCreating || isUpdating ? 'Saving…' : editingJob ? 'Save changes' : 'Save draft'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
