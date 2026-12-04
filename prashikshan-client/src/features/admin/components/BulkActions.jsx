import { useState } from 'react';
import { CheckCircle, XCircle, ShieldAlert, Trash2, X, AlertTriangle } from 'lucide-react';

const ROLES = [
  'student',
  'college_admin',
  'placement_officer',
  'company_hr',
  'recruiter',
  'mentor',
  'trainer',
  'alumni',
  'super_admin',
];

export default function BulkActions({
  selectedCount = 0,
  onClearSelection,
  onExecuteBulkAction,
  isLoading = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null); // 'activate' | 'deactivate' | 'change_role' | 'delete'
  const [targetRole, setTargetRole] = useState('student');
  const [reason, setReason] = useState('');

  if (selectedCount === 0) return null;

  const handleOpenAction = (action) => {
    setSelectedAction(action);
    setReason('');
    setModalOpen(true);
  };

  const handleConfirm = () => {
    onExecuteBulkAction({
      action: selectedAction,
      role: selectedAction === 'change_role' ? targetRole : undefined,
      reason,
    });
    setModalOpen(false);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-accent-200 bg-accent-50/70 p-3 shadow-sm dark:border-accent-900/60 dark:bg-accent-950/40">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-600 text-xs font-bold text-white">
            {selectedCount}
          </span>
          <span className="text-sm font-medium text-ink-900 dark:text-white">
            {selectedCount} user{selectedCount > 1 ? 's' : ''} selected
          </span>
          <button
            type="button"
            onClick={onClearSelection}
            className="text-xs text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-white"
          >
            Clear selection
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleOpenAction('activate')}
            className="inline-flex items-center gap-1.5 rounded-card bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
          >
            <CheckCircle size={14} />
            <span>Activate</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAction('deactivate')}
            className="inline-flex items-center gap-1.5 rounded-card bg-amber-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-amber-700"
          >
            <XCircle size={14} />
            <span>Deactivate</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAction('change_role')}
            className="inline-flex items-center gap-1.5 rounded-card bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700"
          >
            <ShieldAlert size={14} />
            <span>Change Role</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAction('delete')}
            className="inline-flex items-center gap-1.5 rounded-card bg-rose-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-700"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-card border border-ink-100 bg-white p-6 shadow-2xl dark:border-ink-800 dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle size={20} />
                <h3 className="font-semibold text-ink-900 dark:text-white">
                  Confirm Bulk Action: <span className="capitalize">{selectedAction?.replace('_', ' ')}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="my-4 space-y-3 text-sm text-ink-600 dark:text-ink-300">
              <p>
                You are about to apply{' '}
                <strong className="text-ink-900 dark:text-white capitalize">
                  {selectedAction?.replace('_', ' ')}
                </strong>{' '}
                to <strong className="text-ink-900 dark:text-white">{selectedCount}</strong> selected account{selectedCount > 1 ? 's' : ''}.
              </p>

              {selectedAction === 'change_role' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-700 dark:text-ink-300">
                    Select New Role
                  </label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full rounded-card border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-700 dark:text-ink-300">
                  Reason for Audit Record (Attributable)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Administrative cycle review or policy violation..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-card border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              {selectedAction === 'delete' && (
                <div className="rounded-card border border-rose-200 bg-rose-50 p-2 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
                  ⚠️ <strong>Destructive Operation:</strong> Deleted user records cannot be automatically recovered.
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-card border border-ink-200 px-4 py-2 text-xs font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleConfirm}
                className="rounded-card bg-accent-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-accent-700 disabled:opacity-50"
              >
                {isLoading ? 'Executing...' : 'Confirm & Execute'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
