import React, { useState } from 'react';
import { MessageSquare, Trash2, Send, CornerDownRight, User } from 'lucide-react';
import { useCreateForumCommentMutation, useDeleteForumCommentMutation } from '../forumApi';
import { useSelector } from 'react-redux';

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return d.toLocaleDateString();
}

export default function CommentThread({ targetType, targetId, comments = [], questionId }) {
  const currentUser = useSelector((state) => state.auth?.user);
  const [showInput, setShowInput] = useState(false);
  const [content, setContent] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);

  const [createComment, { isLoading: isSubmitting }] = useCreateForumCommentMutation();
  const [deleteComment, { isLoading: isDeleting }] = useDeleteForumCommentMutation();

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;

    try {
      await createComment({
        targetType,
        targetId,
        content: content.trim(),
        questionId: questionId || targetId,
      }).unwrap();
      setContent('');
      setShowInput(false);
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment({ id: commentId, questionId: questionId || targetId }).unwrap();
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  return (
    <div className="mt-3 border-t border-ink-100/80 pt-2 text-xs">
      <div className="flex items-center justify-between py-1">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1.5 font-medium text-ink-500 hover:text-ink-800 transition-colors"
        >
          <MessageSquare size={13} />
          <span>
            {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
          </span>
        </button>

        {!showInput && (
          <button
            type="button"
            onClick={() => setShowInput(true)}
            className="text-accent-600 hover:text-accent-700 font-medium hover:underline flex items-center gap-1"
          >
            <CornerDownRight size={12} /> Add comment
          </button>
        )}
      </div>

      {isExpanded && comments.length > 0 && (
        <div className="mt-2 space-y-2 border-l-2 border-ink-100 pl-3">
          {comments.map((comment) => {
            const authorName =
              [comment.author?.firstName, comment.author?.lastName].filter(Boolean).join(' ') || 'User';
            const canDelete =
              currentUser &&
              (String(currentUser._id || currentUser.id) === String(comment.author?._id || comment.author) ||
                ['super_admin', 'college_admin'].includes(currentUser.role));

            return (
              <div key={comment._id} className="group flex items-start justify-between gap-2 py-1 leading-relaxed">
                <div className="flex-1">
                  <span className="text-ink-700 dark:text-ink-300">{comment.content}</span>
                  <span className="text-ink-400 ml-2">
                    —{' '}
                    <span className="font-medium text-accent-700 dark:text-accent-400">
                      {authorName}
                    </span>{' '}
                    <span className="text-[10px] text-ink-400">{formatTime(comment.createdAt)}</span>
                  </span>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    disabled={isDeleting}
                    title="Delete comment"
                    className="opacity-0 group-hover:opacity-100 text-ink-400 hover:text-rose-600 transition-opacity p-0.5"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showInput && (
        <form onSubmit={handleAddComment} className="mt-2.5 flex items-center gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type a constructive comment (min 2 chars)..."
            required
            minLength={2}
            maxLength={1000}
            className="flex-1 rounded-lg border border-ink-200 bg-paper px-3 py-1.5 text-xs text-ink-900 outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500"
          />
          <button
            type="submit"
            disabled={isSubmitting || content.trim().length < 2}
            className="inline-flex items-center gap-1 rounded-lg bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-accent-700 disabled:opacity-50"
          >
            <Send size={12} /> {isSubmitting ? 'Posting...' : 'Reply'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowInput(false);
              setContent('');
            }}
            className="rounded-lg px-2 py-1.5 text-xs text-ink-500 hover:bg-ink-100"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}
