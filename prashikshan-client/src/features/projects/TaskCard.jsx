import { MessageSquare, Paperclip, Calendar } from 'lucide-react';

const PRIORITY_COLOR = { low: 'bg-ink-100 text-ink-500', medium: 'bg-amber-100 text-amber-600', high: 'bg-red-100 text-red-600' };

export default function TaskCard({ task, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full cursor-grab rounded-card border border-ink-100 bg-paper p-3 text-left shadow-card active:cursor-grabbing"
    >
      <p className="mb-2 text-sm font-medium text-ink-900">{task.title}</p>
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${PRIORITY_COLOR[task.priority] || PRIORITY_COLOR.medium}`}>
          {task.priority}
        </span>
        <div className="flex items-center gap-2 text-ink-300">
          {task.dueDate && (
            <span className="flex items-center gap-1 text-xs">
              <Calendar size={12} /> {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
          {task.comments?.length > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <MessageSquare size={12} /> {task.comments.length}
            </span>
          )}
          {task.attachments?.length > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <Paperclip size={12} /> {task.attachments.length}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}