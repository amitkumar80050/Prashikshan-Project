import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Bookmark, X, Briefcase, GraduationCap, FolderKanban, Users } from 'lucide-react';
import { toggleBookmark, clearBookmarks } from './bookmarksSlice';
import { useToggleBookmarkMutation } from './bookmarksApi';
import Button from '../../components/Button';

const TYPE_ICON = { job: Briefcase, internship: Briefcase, course: GraduationCap, project: FolderKanban, mentor: Users };

export default function BookmarksPage() {
  const items = useSelector((state) => state.bookmarks.items);
  const dispatch = useDispatch();
  const [persistBookmark] = useToggleBookmarkMutation();

  const removeBookmark = async (bookmark) => {
    dispatch(toggleBookmark(bookmark));
    if (bookmark.type !== 'job') return;
    try {
      await persistBookmark({ targetType: 'Job', targetId: bookmark.id }).unwrap();
    } catch {
      dispatch(toggleBookmark(bookmark));
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">My Bookmarks</h1>
        {items.length > 0 && (
          <Button variant="ghost" onClick={() => dispatch(clearBookmarks())}>
            Clear all
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((b) => {
          const Icon = TYPE_ICON[b.type] || Bookmark;
          return (
            <div key={`${b.type}-${b.id}`} className="relative rounded-card border border-ink-100 bg-paper p-5 shadow-card">
              <button
                type="button"
                onClick={() => removeBookmark(b)}
                className="absolute right-3 top-3 text-ink-300 hover:text-red-600"
                aria-label="Remove bookmark"
              >
                <X size={16} />
              </button>
              <Icon size={18} className="mb-2 text-amber-600" />
              <Link to={b.path} className="block font-display text-base font-semibold text-ink-900 hover:underline">
                {b.title}
              </Link>
              {b.subtitle && <p className="mt-1 text-sm text-ink-500">{b.subtitle}</p>}
              <p className="mt-2 text-xs text-ink-300">Saved {new Date(b.savedAt).toLocaleDateString()}</p>
            </div>
          );
        })}
        {items.length === 0 && (
          <p className="text-ink-500">No bookmarks yet — tap the bookmark icon on any job, internship, or course to save it.</p>
        )}
      </div>
    </div>
  );
}