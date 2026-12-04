import { MessageCircle, Send } from 'lucide-react';
import Button from '../../components/Button';

function displayName(user) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Project member';
}

export default function CommentThread({
  comments = [],
  value,
  onChange,
  onSubmit,
  isSubmitting = false,
}) {
  return (
    <section>
      <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
        <MessageCircle size={14} /> Conversation
      </h4>
      <div className="mb-3 max-h-52 space-y-2 overflow-y-auto">
        {comments.map((comment) => (
          <article key={comment._id} className="rounded-xl bg-ink-50 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-semibold text-ink-700">{displayName(comment.byUserId)}</p>
              <p className="text-[11px] text-ink-400">{comment.at && new Date(comment.at).toLocaleString()}</p>
            </div>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-600">{comment.text}</p>
          </article>
        ))}
        {!comments.length && <p className="text-xs text-ink-400">No comments yet. Start the conversation.</p>}
      </div>
      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <input
          value={value}
          onChange={onChange}
          maxLength={2000}
          placeholder="Write a comment…"
          className="min-w-0 flex-1 rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
        />
        <Button type="submit" variant="outline" disabled={isSubmitting || !value.trim()} aria-label="Post comment">
          <Send size={15} />
        </Button>
      </form>
    </section>
  );
}
