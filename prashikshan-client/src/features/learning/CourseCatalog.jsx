import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';
import { useGetCoursesQuery } from './learningApi';

export default function CourseCatalog() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useGetCoursesQuery({ search, page: 1, limit: 20 });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Course Catalog</h1>

      <div className="mb-6 flex items-center gap-2 rounded-card border border-ink-100 bg-paper px-3 py-2 max-w-md">
        <Search size={16} className="text-ink-300" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search courses..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-ink-300"
        />
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading courses…</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data?.items || []).map((course) => (
            <Link
              key={course._id}
              to={`/learning/courses/${course._id}`}
              className="rounded-card border border-ink-100 bg-paper p-5 shadow-card hover:border-ink-300"
            >
              <BookOpen size={18} className="mb-2 text-amber-600" />
              <h3 className="mb-1 font-display text-base font-semibold text-ink-900">{course.title}</h3>
              <p className="mb-2 line-clamp-2 text-sm text-ink-500">{course.description}</p>
              <p className="text-xs text-ink-300">{course.category} · {course.totalVideoCount} videos</p>
            </Link>
          ))}
          {(data?.items || []).length === 0 && <p className="text-ink-500">No published courses yet.</p>}
        </div>
      )}
    </div>
  );
}