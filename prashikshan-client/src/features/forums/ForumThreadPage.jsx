import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGetForumThreadQuery, useGetForumPostsQuery, useCreateForumPostMutation } from './forumApi';
import Button from '../../components/Button';

export default function ForumThreadPage() {
  const { threadId } = useParams();
  const { data: thread, isLoading: threadLoading } = useGetForumThreadQuery(threadId);
  const { data: posts = [], isLoading: postsLoading } = useGetForumPostsQuery(threadId);
  const [createPost, { isLoading: isPosting }] = useCreateForumPostMutation();
  const [reply, setReply] = useState('');

  if (threadLoading) return <p className="text-ink-500">Loading thread…</p>;
  if (!thread) return null;

  const handleReply = async (e) => {
    e.preventDefault();
    await createPost({ threadId, content: reply }).unwrap();
    setReply('');
  };

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink-900">{thread.title}</h1>
      <p className="mb-6 text-sm text-ink-500">
        Started by {[thread.author?.firstName, thread.author?.lastName].filter(Boolean).join(' ') || 'Unknown'} · {thread.category}
      </p>
      <p className="mb-6 whitespace-pre-line text-ink-700">{thread.body}</p>

      <div className="mb-6 space-y-3 border-t border-ink-100 pt-4">
        {postsLoading ? (
          <p className="text-ink-500">Loading replies…</p>
        ) : (
          posts.map((post) => (
            <div key={post._id} className="rounded-card border border-ink-100 bg-paper p-4 shadow-card">
              <p className="mb-1 text-sm font-medium text-ink-900">{[post.author?.firstName, post.author?.lastName].filter(Boolean).join(' ') || 'Unknown'}</p>
              <p className="text-sm text-ink-700">{post.content}</p>
              <p className="mt-1 text-xs text-ink-300">{new Date(post.createdAt).toLocaleString()}</p>
            </div>
          ))
        )}
        {posts.length === 0 && <p className="text-ink-500">No replies yet.</p>}
      </div>

      {!thread.isLocked && (
        <form onSubmit={handleReply} className="space-y-3">
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder="Write a reply…"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" disabled={isPosting}>
            {isPosting ? 'Posting…' : 'Post reply'}
          </Button>
        </form>
      )}
    </div>
  );
}
