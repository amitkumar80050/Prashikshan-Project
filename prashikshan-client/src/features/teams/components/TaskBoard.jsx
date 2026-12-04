import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  MoreVertical,
  Calendar,
  MessageSquare,
  ArrowRight,
  Flag,
  UserCheck,
} from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/Button';
import TaskModal from './TaskModal';
import TaskDetailModal from './TaskDetailModal';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400' },
  { id: 'in_progress', label: 'In Progress', color: 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  { id: 'review', label: 'Under Review', color: 'border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-400' },
  { id: 'done', label: 'Done', color: 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
];

const PRIORITY_BADGES = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  high: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
};

export default function TaskBoard({
  tasks = [],
  members = [],
  currentUserId,
  onSaveTask,
  onMoveTask,
  onDeleteTask,
  onAddComment,
  isLoading = false,
  canManage = true,
}) {
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState(null);
  const [defaultStatusForNew, setDefaultStatusForNew] = useState('todo');

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = task.title?.toLowerCase().includes(q);
        const matchesDesc = task.description?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }
      if (priorityFilter && task.priority !== priorityFilter) return false;
      if (assigneeFilter) {
        if (assigneeFilter === 'me') {
          if (task.assignee?._id?.toString() !== currentUserId?.toString()) return false;
        } else if (assigneeFilter === 'unassigned') {
          if (task.assignee) return false;
        } else {
          if (task.assignee?._id?.toString() !== assigneeFilter) return false;
        }
      }
      return true;
    });
  }, [tasks, search, priorityFilter, assigneeFilter, currentUserId]);

  // Group tasks by status
  const tasksByColumn = useMemo(() => {
    const grouped = { todo: [], in_progress: [], review: [], done: [] };
    for (const t of filteredTasks) {
      if (grouped[t.status]) {
        grouped[t.status].push(t);
      } else {
        grouped.todo.push(t);
      }
    }
    return grouped;
  }, [filteredTasks]);

  const handleOpenCreate = (columnId = 'todo') => {
    setEditingTask(null);
    setDefaultStatusForNew(columnId);
    setIsTaskModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId && onMoveTask) {
      onMoveTask(taskId, targetStatus);
    }
  };

  return (
    <div className="space-y-4">
      {/* Control / Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search */}
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-2.5 text-ink-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tasks by name..."
              className="w-full rounded-lg border border-ink-200 bg-ink-50/50 py-1.5 pl-8 pr-3 text-xs text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-ink-200 bg-white py-1.5 px-2.5 text-xs text-ink-800 focus:border-indigo-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <option value="">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Assignee filter */}
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-lg border border-ink-200 bg-white py-1.5 px-2.5 text-xs text-ink-800 focus:border-indigo-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <option value="">All Assignees</option>
            <option value="me">Assigned to Me</option>
            <option value="unassigned">Unassigned</option>
            {members.map((m) => {
              const u = m.user || {};
              return (
                <option key={u._id || u.id} value={u._id || u.id}>
                  {u.firstName} {u.lastName}
                </option>
              );
            })}
          </select>
        </div>

        {/* Add task button */}
        {canManage && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => handleOpenCreate('todo')}
            className="flex items-center gap-1.5 shrink-0"
          >
            <Plus size={15} />
            <span>New Task</span>
          </Button>
        )}
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start overflow-x-auto pb-4">
        {COLUMNS.map((column) => {
          const colTasks = tasksByColumn[column.id] || [];

          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
              className="flex flex-col rounded-xl border border-ink-100 bg-ink-50/70 p-3 shadow-xs dark:border-ink-800 dark:bg-ink-900/60 min-h-[480px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-ink-200/60 dark:border-ink-800">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${column.id === 'todo' ? 'bg-blue-500' : column.id === 'in_progress' ? 'bg-amber-500' : column.id === 'review' ? 'bg-purple-500' : 'bg-emerald-500'}`} />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink-800 dark:text-ink-200">
                    {column.label}
                  </h4>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-ink-600 shadow-2xs dark:bg-ink-800 dark:text-ink-300">
                    {colTasks.length}
                  </span>
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => handleOpenCreate(column.id)}
                    className="rounded p-1 text-ink-400 hover:bg-white hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                    title={`Add task to ${column.label}`}
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>

              {/* Task Cards Container */}
              <div className="flex-1 space-y-2.5">
                {colTasks.length === 0 ? (
                  <div className="flex h-32 flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 dark:border-ink-800 p-4 text-center">
                    <p className="text-xs text-ink-400">No tasks in {column.label}</p>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => handleOpenCreate(column.id)}
                        className="mt-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        + Add one
                      </button>
                    )}
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const isOverdue =
                      task.dueDate &&
                      task.status !== 'done' &&
                      new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

                    const priorityBadge = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.medium;

                    return (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', task._id)}
                        onClick={() => setSelectedTaskDetail(task)}
                        className="group relative cursor-pointer rounded-lg border border-ink-200/80 bg-white p-3.5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-850 dark:hover:border-indigo-700"
                      >
                        {/* Top: Priority & Due Date */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityBadge}`}
                          >
                            {task.priority || 'medium'}
                          </span>

                          {task.dueDate && (
                            <span
                              className={`flex items-center gap-1 text-[11px] font-medium ${isOverdue ? 'text-red-600 dark:text-red-400 font-bold' : 'text-ink-400'}`}
                            >
                              <Calendar size={11} />
                              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h5 className="text-xs font-semibold text-ink-900 dark:text-white line-clamp-2 mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {task.title}
                        </h5>

                        {/* Description snippet if any */}
                        {task.description && (
                          <p className="text-[11px] text-ink-500 dark:text-ink-400 line-clamp-2 mb-3">
                            {task.description}
                          </p>
                        )}

                        {/* Footer: Assignee & Comment Count */}
                        <div className="flex items-center justify-between pt-2 border-t border-ink-100 dark:border-ink-800/60 mt-2">
                          <div className="flex items-center gap-1.5">
                            <Avatar user={task.assignee} size="xs" />
                            <span className="text-[11px] text-ink-600 dark:text-ink-300 truncate max-w-[100px]">
                              {task.assignee ? `${task.assignee.firstName || ''}` : 'Unassigned'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {task.comments && task.comments.length > 0 && (
                              <span className="flex items-center gap-0.5 text-[11px] text-ink-400">
                                <MessageSquare size={12} />
                                {task.comments.length}
                              </span>
                            )}

                            {/* Quick status cycle button */}
                            {canManage && (
                              <select
                                value={task.status}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => onMoveTask && onMoveTask(task._id, e.target.value)}
                                className="rounded border border-ink-200 bg-ink-50 text-[10px] text-ink-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 focus:outline-none"
                              >
                                <option value="todo">To Do</option>
                                <option value="in_progress">In Progress</option>
                                <option value="review">Review</option>
                                <option value="done">Done</option>
                              </select>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Creation & Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={(data) => {
          if (editingTask) {
            return onSaveTask({ ...data, taskId: editingTask._id });
          }
          return onSaveTask({ ...data, status: data.status || defaultStatusForNew });
        }}
        task={editingTask}
        members={members}
        isLoading={isLoading}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={Boolean(selectedTaskDetail)}
        onClose={() => setSelectedTaskDetail(null)}
        task={selectedTaskDetail ? tasks.find((t) => t._id === selectedTaskDetail._id) || selectedTaskDetail : null}
        onStatusChange={(taskId, newStatus) => {
          if (onMoveTask) onMoveTask(taskId, newStatus);
        }}
        onAddComment={onAddComment}
        onEdit={(task) => handleOpenEdit(task)}
        onDelete={(taskId) => onDeleteTask && onDeleteTask(taskId)}
        canManage={canManage}
      />
    </div>
  );
}
