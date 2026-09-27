import { useSelector, useDispatch } from 'react-redux';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toggleBookmark, selectIsBookmarked } from './bookmarksSlice';

/**
 * Usage: <BookmarkButton id={job._id} type="job" title={job.title}
 *          subtitle={job.companyId?.name} path={`/jobs/${job._id}`} />
 */
export default function BookmarkButton({ id, type, title, subtitle, path, className = '' }) {
  const dispatch = useDispatch();
  const isBookmarked = useSelector((state) => selectIsBookmarked(state, id, type));

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleBookmark({ id, type, title, subtitle, path }));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
      className={`text-ink-300 hover:text-amber-600 ${isBookmarked ? 'text-amber-600' : ''} ${className}`}
    >
      {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
    </button>
  );
}