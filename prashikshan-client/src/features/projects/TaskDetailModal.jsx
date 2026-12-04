import { useState } from 'react';
import { CalendarDays, FileText, Paperclip, Trash2 } from 'lucide-react';
import {
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useAddCommentMutation,
  useUploadAttachmentMutation,
} from './projectApi';
import Modal from '../../components/Modal';
import CommentThread from './CommentThread';

function taskMemberName(member) {
  return [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email;
}

export default function TaskDetailModal({ project, taskId, canEdit = false, isManager = false, onClose }) {
  const task = project.tasks?.find((item) => item._id === taskId);
  const [updateTask, { error: updateError }] = useUpdateTaskMutation();
  const [deleteTask, { error: deleteError }] = useDeleteTaskMutation();
  const [addComment, { isLoading: isCommenting, error: commentError }] = useAddCommentMutation();
  const [uploadAttachment, { isLoading: isUploading, error: uploadError }] = useUploadAttachmentMutation();
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '');
  const [commentText, setCommentText] = useState('');
  const [actionError, setActionError] = useState('');

  if (!task) return null;

  const update = async (body) => {
    setActionError('');
    try {
      await updateTask({ projectId: project._id, taskId, expectedUpdatedAt: project.updatedAt, ...body }).unwrap();
    } catch (error) {
      setActionError(error?.data?.message || 'Task update failed. Refresh the board and try again.');
    }
  };
  const handleAssigneeChange = (assigneeId) => update({ assigneeId: assigneeId || null });
  const handlePriorityChange = (priority) => update({ priority });
  const handleSaveDetails = async (event) => {
    event.preventDefault();
    await update({ title: title.trim(), description: description.trim(), dueDate: dueDate || null });
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    setActionError('');
    try {
      await addComment({ projectId: project._id, taskId, text: commentText.trim() }).unwrap();
      setCommentText('');
    } catch (error) {
      setActionError(error?.data?.message || 'Comment could not be posted.');
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setActionError('Files must be 10 MB or smaller.');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    setActionError('');
    try {
      await uploadAttachment({ projectId: project._id, taskId, formData }).unwrap();
    } catch (error) {
      setActionError(error?.data?.message || 'File upload failed. Check the file type and try again.');
    }
  };

  const handleDelete = async () => {
    setActionError('');
    try {
      await deleteTask({ projectId: project._id, taskId }).unwrap();
      onClose();
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to delete this task.');
    }
  };

  const mutationError = actionError || updateError?.data?.message || deleteError?.data?.message || commentError?.data?.message || uploadError?.data?.message;
  return (
    <Modal open onClose={onClose} title={task.title}>
      <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
        {mutationError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{mutationError}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-ink-500">Priority
            <select value={task.priority || 'medium'} onChange={(event) => handlePriorityChange(event.target.value)} disabled={!canEdit} className="mt-1 w-full rounded-xl border border-ink-100 bg-paper px-3 py-2 text-sm text-ink-800 outline-none focus:border-violet-400 disabled:opacity-60">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-ink-500">Assignee
            <select value={task.assigneeId?._id || task.assigneeId || ''} onChange={(event) => handleAssigneeChange(event.target.value)} disabled={!canEdit} className="mt-1 w-full rounded-xl border border-ink-100 bg-paper px-3 py-2 text-sm text-ink-800 outline-none focus:border-violet-400 disabled:opacity-60">
              <option value="">Unassigned</option>
              {(project.teamMemberIds || []).map((member) => <option key={member._id} value={member._id}>{taskMemberName(member)}</option>)}
            </select>
          </label>
        </div>
        <form onSubmit={handleSaveDetails} className="space-y-3 rounded-xl bg-ink-50/70 p-3">
          <label className="block text-xs font-medium text-ink-500">Task title
            <input value={title} onChange={(event) => setTitle(event.target.value)} disabled={!canEdit} required minLength={2} maxLength={160} className="mt-1 w-full rounded-lg border border-ink-100 bg-paper px-3 py-2 text-sm text-ink-800 outline-none focus:border-violet-400 disabled:opacity-60" />
          </label>
          <label className="block text-xs font-medium text-ink-500">Description
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} disabled={!canEdit} maxLength={4000} rows={3} placeholder="Add context, requirements, or acceptance criteria…" className="mt-1 w-full resize-y rounded-lg border border-ink-100 bg-paper px-3 py-2 text-sm text-ink-800 outline-none focus:border-violet-400 disabled:opacity-60" />
          </label>
          <label className="block text-xs font-medium text-ink-500">Due date
            <span className="relative mt-1 block"><CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} disabled={!canEdit} className="w-full rounded-lg border border-ink-100 bg-paper py-2 pl-9 pr-3 text-sm text-ink-800 outline-none focus:border-violet-400 disabled:opacity-60" />
            </span>
          </label>
          {canEdit && <button type="submit" className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700">Save task details</button>}
        </form>

        <section>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">Attachments</h4>
          <div className="mb-3 space-y-1.5">
            {(task.attachments || []).map((attachment) => (
              <a key={attachment._id} href={attachment.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg bg-ink-50 px-3 py-2 text-sm text-ink-700 hover:text-violet-700">
                <FileText size={15} /> <span className="min-w-0 flex-1 truncate">{attachment.filename}</span>
                {attachment.size ? <span className="shrink-0 text-xs text-ink-400">{Math.max(1, Math.round(attachment.size / 1024))} KB</span> : null}
              </a>
            ))}
            {(task.attachments || []).length === 0 && <p className="text-xs text-ink-400">No attachments yet.</p>}
          </div>
          {canEdit && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-100 px-3 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50">
              <Paperclip size={14} /> {isUploading ? 'Uploading…' : 'Attach file'}
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp" onChange={handleFileChange} className="hidden" disabled={isUploading} />
            </label>
          )}
        </section>

        <CommentThread
          comments={task.comments || []}
          value={commentText}
          onChange={(event) => setCommentText(event.target.value)}
          onSubmit={handleAddComment}
          isSubmitting={isCommenting}
        />

        {isManager && (
          <button type="button" onClick={handleDelete} className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">
            <Trash2 size={14} /> Delete task
          </button>
        )}
      </div>
    </Modal>
  );
}
