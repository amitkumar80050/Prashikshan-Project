import { useState } from 'react';
import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import { useCreateTaskMutation, useMoveTaskMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import TaskCard from './TaskCard';
import TaskDetailModal from './TaskDetailModal';

const COLUMNS = [
  { key: 'todo', label: 'To do', color: 'bg-ink-300' },
  { key: 'in_progress', label: 'In progress', color: 'bg-violet-500' },
  { key: 'review', label: 'In review', color: 'bg-amber-500' },
  { key: 'done', label: 'Done', color: 'bg-teal-500' },
];

export default function KanbanBoard({ project, canEdit = false, isManager = false }) {
  const [createTask, { isLoading: isCreating, error: createError }] = useCreateTaskMutation();
  const [moveTask, { error: moveError, isLoading: isMoving }] = useMoveTaskMutation();
  const [addingToColumn, setAddingToColumn] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [actionError, setActionError] = useState('');
  const tasks = project.tasks || [];

  const tasksByColumn = (status) => tasks.filter((task) => task.status === status).sort((first, second) => first.order - second.order);
  const completedCount = tasks.filter((task) => task.status === 'done').length;

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await createTask({
        projectId: project._id,
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        dueDate: newTaskDueDate || undefined,
        priority: newTaskPriority,
        status: addingToColumn,
      }).unwrap();
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskDueDate('');
      setNewTaskPriority('medium');
      setAddingToColumn(null);
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to add this task.');
    }
  };

  const handleDragStart = (event, taskId) => {
    if (!canEdit) return;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = async (event, columnKey) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('taskId');
    setDragOverColumn(null);
    if (!taskId || !canEdit) return;

    try {
      await moveTask({
        projectId: project._id,
        taskId,
        status: columnKey,
        order: tasksByColumn(columnKey).length,
        expectedUpdatedAt: project.updatedAt,
      }).unwrap();
    } catch (error) {
      setActionError(error?.data?.message || 'The board changed. It has been refreshed; please try again.');
    }
  };

  return (
    <section className="rounded-2xl border border-ink-100 bg-paper p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">Team workspace</p>
          <h2 className="mt-1 font-display text-lg font-semibold text-ink-900">Task board</h2>
          <p className="mt-1 text-sm text-ink-500">{completedCount} of {tasks.length} tasks complete</p>
        </div>
        {isMoving && <span role="status" className="inline-flex items-center gap-2 text-xs text-ink-400"><RefreshCw size={13} className="animate-spin" /> Updating board</span>}
      </div>
      {(actionError || createError || moveError) && (
        <p role="alert" className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {actionError || createError?.data?.message || moveError?.data?.message || 'Unable to update the task board.'}
        </p>
      )}
      {!canEdit && (
        <p className="mb-4 rounded-xl bg-violet-50 px-3 py-2.5 text-sm text-violet-800">Join the project team to collaborate on tasks.</p>
      )}
      <div className="-mx-1 overflow-x-auto px-1 pb-2">
        <div className="grid min-w-[880px] grid-cols-4 gap-3">
          {COLUMNS.map((column) => (
            <div
              key={column.key}
              onDragOver={(event) => {
                if (!canEdit) return;
                event.preventDefault();
                setDragOverColumn(column.key);
              }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(event) => handleDrop(event, column.key)}
              className={`rounded-2xl border p-3 transition-colors ${
                dragOverColumn === column.key ? 'border-violet-300 bg-violet-50/70' : 'border-ink-50 bg-ink-50/60'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                  <span className={`h-2 w-2 rounded-full ${column.color}`} />
                  {column.label}
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-ink-400">{tasksByColumn(column.key).length}</span>
                </h3>
                {canEdit && <button type="button" onClick={() => setAddingToColumn(column.key)} aria-label={`Add task to ${column.label}`} className="rounded-lg p-1.5 text-ink-400 hover:bg-white hover:text-violet-700"><Plus size={16} /></button>}
              </div>
              <div className="min-h-32 space-y-2">
                {tasksByColumn(column.key).map((task) => (
                  <div key={task._id} draggable={canEdit} onDragStart={(event) => handleDragStart(event, task._id)}>
                    <TaskCard task={task} onClick={() => setSelectedTaskId(task._id)} />
                  </div>
                ))}
                {tasksByColumn(column.key).length === 0 && <p className="rounded-xl border border-dashed border-ink-100 px-2 py-5 text-center text-xs text-ink-300">Drop tasks here</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={!!addingToColumn} onClose={() => setAddingToColumn(null)} title={`Add task to ${COLUMNS.find((column) => column.key === addingToColumn)?.label || 'board'}`}>
        <form onSubmit={handleCreateTask} className="space-y-4">
          <label className="block text-sm font-medium text-ink-700">Task title
            <input value={newTaskTitle} onChange={(event) => setNewTaskTitle(event.target.value)} placeholder="What needs to get done?" required minLength={2} maxLength={160} autoFocus className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <label className="block text-sm font-medium text-ink-700">Details <span className="font-normal text-ink-400">(optional)</span>
            <textarea value={newTaskDescription} onChange={(event) => setNewTaskDescription(event.target.value)} maxLength={4000} rows={3} placeholder="Add context for the team…" className="mt-1.5 w-full resize-y rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink-700">Priority
              <select value={newTaskPriority} onChange={(event) => setNewTaskPriority(event.target.value)} className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper px-3 py-2.5 text-sm outline-none focus:border-violet-400">
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </label>
            <label className="block text-sm font-medium text-ink-700">Due date
              <input type="date" value={newTaskDueDate} onChange={(event) => setNewTaskDueDate(event.target.value)} className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
            </label>
          </div>
          <Button type="submit" variant="accent" className="w-full justify-center" disabled={isCreating}>{isCreating ? 'Adding…' : 'Add task'}</Button>
        </form>
      </Modal>

      {selectedTaskId && (
        <TaskDetailModal
          project={project}
          taskId={selectedTaskId}
          canEdit={canEdit}
          isManager={isManager}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </section>
  );
}
