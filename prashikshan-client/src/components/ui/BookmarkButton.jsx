import { Bookmark } from 'lucide-react';
import { useToggleBookmarkMutation } from '../../features/bookmarks/bookmarksApi';

export default function BookmarkButton({ targetType, targetId, isBookmarked = false, className = '' }) {
  const [toggleBookmark, { isLoading }] = useToggleBookmarkMutation();

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleBookmark({ targetType, targetId });
      }}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
      className={`rounded-full p-1.5 hover:bg-ink-100 dark:hover:bg-ink-800 ${className}`}
    >
      <Bookmark size={16} className={isBookmarked ? 'fill-accent-600 text-accent-600' : 'text-ink-400'} />
    </button>
  );
}