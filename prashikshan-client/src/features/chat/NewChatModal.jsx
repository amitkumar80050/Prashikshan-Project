import { useState } from 'react';
import { useStartChatMutation } from './chatApi';
import { useSearchCandidatesQuery } from '../jobs/jobApi';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

/**
 * Simple participant picker reusing the candidate search endpoint from
 * Phase 13 to find users by name. Works for HR/mentor/placement-officer
 * roles who have access to /candidates; for a student-to-student or
 * student-to-mentor picker, swap the query source accordingly.
 */
export default function NewChatModal({ open, onClose, onCreated }) {
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const { data } = useSearchCandidatesQuery({ limit: 10 }, { skip: !open });
  const [startChat, { isLoading }] = useStartChatMutation();

  const handleStart = async (e) => {
    e.preventDefault();
    const chat = await startChat({ participantIds: [selectedUserId] }).unwrap();
    onCreated(chat.data);
  };

  return (
    <Modal open={open} onClose={onClose} title="Start a new conversation">
      <form onSubmit={handleStart} className="space-y-4">
        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          required
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        >
          <option value="">Select a person…</option>
          {(data?.data || []).map((student) => (
            <option key={student.userId?._id} value={student.userId?._id}>
              {student.userId?.name} ({student.rollNumber})
            </option>
          ))}
        </select>
        <Button type="submit" variant="accent" className="w-full" disabled={!selectedUserId || isLoading}>
          {isLoading ? 'Starting…' : 'Start chat'}
        </Button>
      </form>
    </Modal>
  );
}