import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 px-4">
      <div className="w-full max-w-lg rounded-card bg-paper p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink-900">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="text-ink-300 hover:text-ink-900">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
