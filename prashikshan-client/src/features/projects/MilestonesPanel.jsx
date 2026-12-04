import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAddMilestoneMutation, useUpdateMilestoneMutation, useDeleteMilestoneMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import MilestoneTimeline from './MilestoneTimeline';

export default function MilestonesPanel({ project, canEdit = false, isManager = false }) {
  const [addMilestone, { isLoading: isAdding, error: addError }] = useAddMilestoneMutation();
  const [updateMilestone, { error: updateError }] = useUpdateMilestoneMutation();
  const [deleteMilestone, { error: deleteError }] = useDeleteMilestoneMutation();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [actionError, setActionError] = useState('');

  const handleAdd = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await addMilestone({ projectId: project._id, title, description, dueDate: dueDate || undefined }).unwrap();
      setTitle('');
      setDescription('');
      setDueDate('');
      setOpen(false);
    } catch (requestError) {
      setActionError(requestError?.data?.message || 'Unable to add this milestone.');
    }
  };

  const cycleStatus = (milestone) => {
    const next = { pending: 'in_progress', in_progress: 'done', done: 'done' }[milestone.status];
    if (next !== milestone.status) updateMilestone({ projectId: project._id, milestoneId: milestone._id, status: next });
  };

  const error = actionError || addError?.data?.message || updateError?.data?.message || deleteError?.data?.message;
  return (
    <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">Delivery plan</p>
          <h2 className="mt-1 font-display text-lg font-semibold text-ink-900">Milestone timeline</h2>
        </div>
        {canEdit && <Button variant="accent" onClick={() => setOpen(true)}><Plus size={16} /> Add milestone</Button>}
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
      <MilestoneTimeline
        milestones={project.milestones || []}
        canEdit={canEdit}
        isManager={isManager}
        onAdvance={cycleStatus}
        onDelete={(milestone) => deleteMilestone({ projectId: project._id, milestoneId: milestone._id })}
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Add project milestone">
        <form onSubmit={handleAdd} className="space-y-4">
          <label className="block text-sm font-medium text-ink-700">Milestone title
            <input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={2} maxLength={160} placeholder="e.g. Product prototype reviewed" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <label className="block text-sm font-medium text-ink-700">Details <span className="font-normal text-ink-400">(optional)</span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} placeholder="What does the team need to deliver?" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <label className="block text-sm font-medium text-ink-700">Due date
            <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <Button type="submit" variant="accent" className="w-full justify-center" disabled={isAdding}>{isAdding ? 'Adding…' : 'Add milestone'}</Button>
        </form>
      </Modal>
    </section>
  );
}
