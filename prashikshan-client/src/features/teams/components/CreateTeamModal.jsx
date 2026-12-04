import { useState } from 'react';
import { Users2, Tag, FileText, AlertCircle } from 'lucide-react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';

export default function CreateTeamModal({ isOpen, onClose, onCreate, isLoading }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Team name is required.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      tags: tags
        ? tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };

    try {
      await onCreate(payload);
      setName('');
      setDescription('');
      setTags('');
      onClose();
    } catch (err) {
      setError(err?.data?.message || err?.message || 'Failed to create team.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Collaboration Team">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-ink-500 dark:text-ink-400">
          Create a dedicated workspace for your project, hackathon, or training batch. You will automatically be assigned as the Team Leader.
        </p>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1">
            Team Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Users2 size={16} className="absolute left-3 top-2.5 text-ink-400" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Autonomous Drone Navigation Team"
              required
              className="w-full rounded-lg border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1">
            Team Objective & Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what your team is building or coordinating..."
            className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1">
            Topic Tags (comma-separated)
          </label>
          <div className="relative">
            <Tag size={16} className="absolute left-3 top-2.5 text-ink-400" />
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. AI, Fullstack, Research, Python"
              className="w-full rounded-lg border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-ink-100 dark:border-ink-800">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Team Workspace'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
