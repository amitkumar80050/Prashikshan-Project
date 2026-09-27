import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAddMilestoneMutation, useUpdateMilestoneMutation, useDeleteMilestoneMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';

export default function MilestonesPanel({ project }) {
  const [addMilestone, { isLoading: isAdding }] = useAddMilestoneMutation();
  const [updateMilestone] = useUpdateMilestoneMutation();
  const [deleteMilestone] = useDeleteMilestoneMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    await addMilestone({ projectId: project._id, title, dueDate }).unwrap();
    setTitle('');
    setDueDate('');
    setOpen(false);
  };

  const cycleStatus = (milestone) => {
    const next = { pending: 'in_progress', in_progress: 'done', done: 'pending' }[milestone.status];
    updateMilestone({ projectId: project._id, milestoneId: milestone._id, status: next });
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add milestone
        </Button>
      </div>

      <div className="space-y-3">
        {(project.milestones || []).map((milestone) => (
          <div key={milestone._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
            <div>
              <p className="font-medium text-ink-900">{milestone.title}</p>
              {milestone.dueDate && (
                <p className="text-sm text-ink-500">Due {new Date(milestone.dueDate).toLocaleDateString()}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => cycleStatus(milestone)}>
                <StatusBadge status={milestone.status} />
              </button>
              <button
                type="button"
                onClick={() => deleteMilestone({ projectId: project._id, milestoneId: milestone._id })}
                className="text-ink-300 hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {(project.milestones || []).length === 0 && <p className="text-ink-500">No milestones yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add milestone">
        <form onSubmit={handleAdd} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Milestone title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isAdding}>
            {isAdding ? 'Adding…' : 'Add milestone'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}