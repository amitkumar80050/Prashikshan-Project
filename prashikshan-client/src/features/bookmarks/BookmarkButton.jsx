import { useSelector, useDispatch } from 'react-redux';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toggleBookmark, selectIsBookmarked } from './bookmarksSlice';
import { useToggleBookmarkMutation } from './bookmarksApi';

/**
 * Usage: <BookmarkButton id={job._id} type="job" title={job.title}
 *          subtitle={job.companyId?.name} path={`/jobs/${job._id}`} />
 */
export default function BookmarkButton({ id, type, title, subtitle, path, className = '' }) {
  const dispatch = useDispatch();
  const isBookmarked = useSelector((state) => selectIsBookmarked(state, id, type));
  const [persistBookmark, { isLoading: isSaving, error }] = useToggleBookmarkMutation();

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const bookmark = { id, type, title, subtitle, path };
    dispatch(toggleBookmark(bookmark));

    if (type === 'job') {
      try {
        await persistBookmark({ targetType: 'Job', targetId: id }).unwrap();
      } catch {
        dispatch(toggleBookmark(bookmark));
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
      aria-pressed={isBookmarked}
      title={error?.data?.message || (isBookmarked ? 'Remove bookmark' : 'Save job')}
      disabled={type === 'job' && isSaving}
      className={`text-ink-300 hover:text-amber-600 ${isBookmarked ? 'text-amber-600' : ''} ${className}`}
    >
      {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
    </button>
  );
}