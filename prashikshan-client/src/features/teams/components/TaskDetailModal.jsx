import { useState } from 'react';
import {
  Calendar,
  Clock,
  Flag,
  User,
  MessageSquare,
  Paperclip,
  Trash2,
  Edit2,
  Send,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import Avatar from '../../../components/ui/Avatar';

const PRIORITY_THEME = {
  urgent: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
  high: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  medium: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  low: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
};

const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Under Review',
  done: 'Completed',
};

export default function TaskDetailModal({
  isOpen,
  onClose,
  task,
  onStatusChange,
  onAddComment,
  onEdit,
  onDelete,
  canManage = true,
}) {
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState('');

  if (!isOpen || !task) return null;

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setCommentError('');
    setIsSubmittingComment(true);
    try {
      await onAddComment(task._id, commentText.trim());
      setCommentText('');
    } catch (err) {
      setCommentError(err?.data?.message || err?.message || 'Failed to post comment.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const isOverdue =
    task.dueDate &&
    task.status !== 'done' &&
    new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  const priorityStyle = PRIORITY_THEME[task.priority] || PRIORITY_THEME.medium;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Workspace">
      <div className="space-y-5">
        {/* Header & Meta Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ink-100 dark:border-ink-800">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${priorityStyle}`}
            >
              <Flag size={12} />
              {task.priority || 'medium'}
            </span>

            {/* Quick Status Dropdown */}
            <select
              value={task.status}
              onChange={(e) => onStatusChange && onStatusChange(task._id, e.target.value)}
              className="rounded-full border border-ink-200 bg-ink-50 px-3 py-0.5 text-xs font-semibold text-ink-800 focus:border-indigo-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Under Review</option>
              <option value="done">Completed</option>
            </select>

            {isOverdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                <AlertCircle size={12} />
                Overdue
              </span>
            )}
          </div>

          {/* Action buttons */}
          {canManage && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(task);
                  }}
                  className="rounded p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                  title="Edit Task"
                >
                  <Edit2 size={16} />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(task._id);
                    onClose();
                  }}
                  className="rounded p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  title="Delete Task"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Task Title & Description */}
        <div>
          <h2 className="text-lg font-bold text-ink-900 dark:text-white mb-2">{task.title}</h2>
          <p className="text-sm text-ink-600 dark:text-ink-300 whitespace-pre-wrap leading-relaxed">
            {task.description || <span className="italic text-ink-400">No description provided.</span>}
          </p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-ink-50/70 p-3.5 dark:bg-ink-800/40 border border-ink-100 dark:border-ink-800/80">
          {/* Assignee */}
          <div className="flex items-center gap-2.5">
            <Avatar user={task.assignee} size="sm" />
            <div className="text-xs">
              <span className="text-ink-400 block font-medium">Assignee</span>
              <span className="font-semibold text-ink-800 dark:text-ink-200">
                {task.assignee
                  ? `${task.assignee.firstName || ''} ${task.assignee.lastName || ''}`
                  : 'Unassigned'}
              </span>
            </div>
          </div>

          {/* Due date */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-200/60 text-ink-600 dark:bg-ink-700 dark:text-ink-300">
              <Calendar size={15} />
            </div>
            <div className="text-xs">
              <span className="text-ink-400 block font-medium">Due Date</span>
              <span className="font-semibold text-ink-800 dark:text-ink-200">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        {Array.isArray(task.tags) && task.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Comments Section */}
        <div className="pt-3 border-t border-ink-100 dark:border-ink-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-3 flex items-center gap-1.5">
            <MessageSquare size={14} />
            <span>Discussion ({task.comments?.length || 0})</span>
          </h4>

          {commentError && (
            <p className="mb-2 text-xs text-red-600 dark:text-red-400">{commentError}</p>
          )}

          {/* Comment list */}
          <div className="space-y-3 max-h-56 overflow-y-auto pr-1 mb-3">
            {(!task.comments || task.comments.length === 0) ? (
              <p className="text-xs text-ink-400 italic">No comments yet. Start the conversation!</p>
            ) : (
              task.comments.map((c, idx) => (
                <div
                  key={c._id || idx}
                  className="rounded-lg bg-ink-50/70 p-3 dark:bg-ink-800/40 border border-ink-100 dark:border-ink-800"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-ink-900 dark:text-white">
                      {c.byUser?.firstName ? `${c.byUser.firstName} ${c.byUser.lastName || ''}` : 'Team Member'}
                    </span>
                    <span className="text-[10px] text-ink-400">
                      {c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p className="text-xs text-ink-700 dark:text-ink-300 whitespace-pre-wrap">{c.text}</p>
                </div>
              ))
            )}
          </div>

          {/* Comment Input */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment or update..."
              className="flex-1 rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmittingComment || !commentText.trim()}
              className="flex items-center gap-1 shrink-0"
            >
              <Send size={13} />
              <span>Send</span>
            </Button>
          </form>
        </div>
      </div>
    </Modal>
  );
}
