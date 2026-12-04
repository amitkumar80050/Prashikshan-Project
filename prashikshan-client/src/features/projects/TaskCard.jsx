import { CalendarDays, MessageCircle, Paperclip } from 'lucide-react';

const PRIORITY_STYLE = {
  low: 'bg-teal-50 text-teal-700',
  medium: 'bg-amber-50 text-amber-700',
  high: 'bg-red-50 text-red-700',
};

function displayName(user) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(' ') || '';
}

export default function TaskCard({ task, onClick }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const assignee = displayName(task.assigneeId);
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full cursor-pointer rounded-xl border border-ink-100 bg-paper p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-sm font-semibold leading-5 text-ink-900">{task.title}</p>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.medium}`}>
          {task.priority || 'medium'}
        </span>
      </div>
      {task.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-500">{task.description}</p>}
      <div className="mt-3 flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-ink-400">
        {task.dueDate && (
          <span className={`inline-flex items-center gap-1 text-[11px] ${isOverdue ? 'font-medium text-red-600' : ''}`}>
            <CalendarDays size={12} /> {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
        {task.comments?.length > 0 && <span className="inline-flex items-center gap-1 text-[11px]"><MessageCircle size={12} /> {task.comments.length}</span>}
        {task.attachments?.length > 0 && <span className="inline-flex items-center gap-1 text-[11px]"><Paperclip size={12} /> {task.attachments.length}</span>}
        {assignee && <span className="ml-auto max-w-full truncate rounded-full bg-ink-50 px-2 py-1 text-[10px] font-medium text-ink-600">{assignee}</span>}
      </div>
    </button>
  );
}
