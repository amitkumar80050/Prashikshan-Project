import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCreateTaskMutation, useMoveTaskMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import TaskCard from './TaskCard';
import TaskDetailModal from './TaskDetailModal';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
];

export default function KanbanBoard({ project }) {
  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [moveTask] = useMoveTaskMutation();

  const [addingToColumn, setAddingToColumn] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const tasksByColumn = (status) =>
    project.tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    await createTask({ projectId: project._id, title: newTaskTitle, status: addingToColumn }).unwrap();
    setNewTaskTitle('');
    setAddingToColumn(null);
  };

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e, columnKey) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    setDragOverColumn(null);
    if (!taskId) return;

    const columnTasks = tasksByColumn(columnKey);
    moveTask({ projectId: project._id, taskId, status: columnKey, order: columnTasks.length });
  };

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((column) => (
          <div
            key={column.key}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverColumn(column.key);
            }}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(e) => handleDrop(e, column.key)}
            className={`rounded-card border p-3 transition-colors ${
              dragOverColumn === column.key ? 'border-amber-400 bg-amber-100/30' : 'border-ink-100 bg-ink-50/50'
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-ink-700">
                {column.label}{' '}
                <span className="ml-1 text-xs font-normal text-ink-300">{tasksByColumn(column.key).length}</span>
              </h3>
              <button type="button" onClick={() => setAddingToColumn(column.key)} className="text-ink-300 hover:text-ink-900">
                <Plus size={16} />
              </button>
            </div>

            <div className="min-h-[100px] space-y-2">
              {tasksByColumn(column.key).map((task) => (
                <div key={task._id} draggable onDragStart={(e) => handleDragStart(e, task._id)}>
                  <TaskCard task={task} onClick={() => setSelectedTaskId(task._id)} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!addingToColumn} onClose={() => setAddingToColumn(null)} title="Add task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <input
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Task title"
            required
            autoFocus
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Adding…' : 'Add task'}
          </Button>
        </form>
      </Modal>

      {selectedTaskId && (
        <TaskDetailModal
          project={project}
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </div>
  );
}