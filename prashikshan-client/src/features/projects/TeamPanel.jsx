import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useAddTeamMemberMutation, useRemoveTeamMemberMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

export default function TeamPanel({ project }) {
  const [addTeamMember, { isLoading: isAdding }] = useAddTeamMemberMutation();
  const [removeTeamMember] = useRemoveTeamMemberMutation();
  const [open, setOpen] = useState(false);
  const [studentId, setStudentId] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    await addTeamMember({ projectId: project._id, studentId }).unwrap();
    setStudentId('');
    setOpen(false);
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add team member
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(project.teamMemberIds || []).map((member) => (
          <div key={member._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
            <div>
              <p className="font-medium text-ink-900">{member.rollNumber}</p>
              <p className="text-sm text-ink-500">{member.department}</p>
            </div>
            <button
              type="button"
              onClick={() => removeTeamMember({ projectId: project._id, studentId: member._id })}
              className="text-ink-300 hover:text-red-600"
            >
              <X size={16} />
            </button>
          </div>
        ))}
        {(project.teamMemberIds || []).length === 0 && <p className="text-ink-500">No team members yet.</p>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add team member">
        <form onSubmit={handleAdd} className="space-y-4">
          <input
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="Student ID (Mongo _id)"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <p className="text-xs text-ink-300">
            Tip: use Candidate Search to find a student's ID, or wire this up to a proper student picker later.
          </p>
          <Button type="submit" variant="accent" className="w-full" disabled={isAdding}>
            {isAdding ? 'Adding…' : 'Add to team'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}