import React from 'react';
import { ChevronUp, ChevronDown, Loader2 } from 'lucide-react';

export default function VoteButton({
  votesCount = 0,
  userVote = 0,
  onVote,
  isLoading = false,
  orientation = 'vertical', // 'vertical' | 'horizontal'
  size = 'md', // 'sm' | 'md'
}) {
  const handleUpvote = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (isLoading) return;
    // If already upvoted, clicking again toggles to 0 (unvote); otherwise +1
    const nextValue = userVote === 1 ? 0 : 1;
    onVote(nextValue);
  };

  const handleDownvote = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (isLoading) return;
    // If already downvoted, clicking again toggles to 0 (unvote); otherwise -1
    const nextValue = userVote === -1 ? 0 : -1;
    onVote(nextValue);
  };

  const isVertical = orientation === 'vertical';

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-ink-100 bg-paper/60 shadow-sm backdrop-blur-sm ${
        isVertical ? 'flex-col p-1.5' : 'flex-row gap-1 px-2 py-1'
      }`}
    >
      <button
        type="button"
        onClick={handleUpvote}
        disabled={isLoading}
        title={userVote === 1 ? 'Remove upvote' : 'Upvote'}
        className={`group flex items-center justify-center rounded p-1 transition-all duration-150 ${
          userVote === 1
            ? 'bg-emerald-50 text-emerald-600 shadow-sm dark:bg-emerald-950/40 dark:text-emerald-400'
            : 'text-ink-400 hover:bg-ink-50 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-ink-100'
        }`}
      >
        <ChevronUp
          size={size === 'sm' ? 14 : 18}
          className={`transition-transform group-hover:-translate-y-0.5 ${userVote === 1 ? 'stroke-[2.5]' : ''}`}
        />
      </button>

      <span
        className={`font-semibold tabular-nums ${
          size === 'sm' ? 'text-xs' : 'text-sm'
        } ${isVertical ? 'my-1' : 'px-1'} ${
          userVote === 1
            ? 'text-emerald-600 dark:text-emerald-400'
            : userVote === -1
            ? 'text-rose-600 dark:text-rose-400'
            : 'text-ink-700 dark:text-ink-300'
        }`}
      >
        {isLoading ? (
          <Loader2 size={12} className="animate-spin text-ink-400" />
        ) : (
          votesCount
        )}
      </span>

      <button
        type="button"
        onClick={handleDownvote}
        disabled={isLoading}
        title={userVote === -1 ? 'Remove downvote' : 'Downvote'}
        className={`group flex items-center justify-center rounded p-1 transition-all duration-150 ${
          userVote === -1
            ? 'bg-rose-50 text-rose-600 shadow-sm dark:bg-rose-950/40 dark:text-rose-400'
            : 'text-ink-400 hover:bg-ink-50 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-ink-100'
        }`}
      >
        <ChevronDown
          size={size === 'sm' ? 14 : 18}
          className={`transition-transform group-hover:translate-y-0.5 ${userVote === -1 ? 'stroke-[2.5]' : ''}`}
        />
      </button>
    </div>
  );
}
