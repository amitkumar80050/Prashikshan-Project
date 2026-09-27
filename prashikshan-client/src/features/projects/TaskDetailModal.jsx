import { useState } from 'react';
import { Paperclip, Send, Trash2 } from 'lucide-react';
import {
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useAddCommentMutation,
  useUploadAttachmentMutation,
} from './projectApi';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

export default function TaskDetailModal({ project, taskId, onClose }) {
  const task = project.tasks.find((t) => t._id === taskId);
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const [addComment, { isLoading: isCommenting }] = useAddCommentMutation();
  const [uploadAttachment, { isLoading: isUploading }] = useUploadAttachmentMutation();

  const [commentText, setCommentText] = useState('');

  if (!task) return null;

  const handleAssigneeChange = (studentId) => {
    updateTask({ projectId: project._id, taskId, assigneeId: studentId || null });
  };

  const handlePriorityChange = (priority) => {
    updateTask({ projectId: project._id, taskId, priority });
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addComment({ projectId: project._id, taskId, text: commentText }).unwrap();
    setCommentText('');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    await uploadAttachment({ projectId: project._id, taskId, formData }).unwrap();
  };

  const handleDelete = async () => {
    await deleteTask({ projectId: project._id, taskId }).unwrap();
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={task.title}>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-500">Priority</label>
            <select
              value={task.priority}
              onChange={(e) => handlePriorityChange(e.target.value)}
              className="w-full rounded-card border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-ink-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-500">Assignee</label>
            <select
              value={task.assigneeId?._id || task.assigneeId || ''}
              onChange={(e) => handleAssigneeChange(e.target.value)}
              className="w-full rounded-card border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-ink-500"
            >
              <option value="">Unassigned</option>
              {(project.teamMemberIds || []).map((member) => (
                <option key={member._id} value={member._id}>
                  {member.rollNumber}
                </option>
              ))}
            </select>
          </div>
        </div>

        {task.description && <p className="text-sm text-ink-700">{task.description}</p>}

        {/* Attachments */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Attachments</h4>
          <div className="mb-2 space-y-1">
            {(task.attachments || []).map((att) => (
              <a
                key={att._id}
                href={att.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-ink-700 hover:underline"
              >
                <Paperclip size={14} /> {att.filename}
              </a>
            ))}
            {(task.attachments || []).length === 0 && <p className="text-xs text-ink-300">No attachments yet.</p>}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-500 hover:text-ink-900">
            <Paperclip size={14} />
            {isUploading ? 'Uploading…' : 'Attach a file'}
            <input type="file" onChange={handleFileChange} className="hidden" disabled={isUploading} />
          </label>
        </div>

        {/* Comments */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Comments</h4>
          <div className="mb-3 max-h-40 space-y-2 overflow-y-auto">
            {(task.comments || []).map((c) => (
              <div key={c._id} className="rounded-card bg-ink-50 p-2 text-sm">
                <p className="text-ink-700">{c.text}</p>
                <p className="mt-1 text-xs text-ink-300">{new Date(c.at).toLocaleString()}</p>
              </div>
            ))}
            {(task.comments || []).length === 0 && <p className="text-xs text-ink-300">No comments yet.</p>}
          </div>
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment…"
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
            <Button type="submit" variant="outline" disabled={isCommenting}>
              <Send size={14} />
            </Button>
          </form>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          className="flex items-center gap-1 text-xs text-red-600 hover:underline"
        >
          <Trash2 size={12} /> Delete task
        </button>
      </div>
    </Modal>
  );
}