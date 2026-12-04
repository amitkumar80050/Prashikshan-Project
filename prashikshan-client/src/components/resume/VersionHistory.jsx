import { useState } from 'react';
import { History, RotateCcw, Save, X } from 'lucide-react';
import Button from '../Button';

export default function VersionHistory({
  isOpen,
  onClose,
  versions = [],
  onCreateSnapshot,
  onRestore,
  isSaving = false,
  isRestoring = false,
}) {
  const [label, setLabel] = useState('');

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    await onCreateSnapshot?.(label.trim() || undefined);
    setLabel('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl dark:bg-ink-900">
        <div className="mb-4 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <History size={18} className="text-primary-600" />
            <h2 className="text-base font-semibold text-ink-900 dark:text-white">Version History</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="mb-5 flex gap-2">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Snapshot label (e.g. Before Amazon Apply)"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
          <Button type="submit" variant="primary" size="sm" iconLeft={Save} loading={isSaving}>
            Save
          </Button>
        </form>

        {versions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-xs text-ink-400 dark:border-ink-800">
            No snapshots saved yet. Save a snapshot to restore anytime.
          </p>
        ) : (
          <div className="space-y-3">
            {versions.map((v) => (
              <div key={v._id} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/70 p-3 dark:border-ink-800 dark:bg-ink-950/50">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">
                    v{v.versionNumber} · {v.label}
                  </p>
                  <p className="text-[11px] text-ink-400">
                    {new Date(v.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isRestoring}
                  onClick={() => onRestore?.(v._id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50 dark:border-ink-700 dark:bg-ink-900 dark:text-primary-400"
                >
                  <RotateCcw size={12} /> Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
