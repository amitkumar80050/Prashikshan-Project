import { useState } from 'react';
import { UserPlus, Mail, Shield, AlertCircle } from 'lucide-react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';

export default function InviteMemberModal({ isOpen, onClose, onInvite, isLoading }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      await onInvite({ email: email.trim(), role });
      setEmail('');
      setRole('member');
      onClose();
    } catch (err) {
      setError(err?.data?.message || err?.message || 'Failed to add collaborator.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Team Collaborator">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-ink-500 dark:text-ink-400">
          Invite a registered student, mentor, or collaborator to your team using their account email address.
        </p>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1">
            Collaborator Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-3 text-ink-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. student@prashikshan.dev"
              required
              className="w-full rounded-lg border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1">
            Team Role & Permissions
          </label>
          <div className="relative">
            <Shield size={16} className="absolute left-3 top-3 text-ink-400" />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="member">Member - Can create/edit tasks, chat, and upload files</option>
              <option value="mentor">Mentor - Can review tasks, guide team, and invite members</option>
              <option value="viewer">Viewer - Read-only access to tasks, files, and chat</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-ink-100 dark:border-ink-800">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading} className="flex items-center gap-2">
            <UserPlus size={16} />
            <span>{isLoading ? 'Adding...' : 'Add Collaborator'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
