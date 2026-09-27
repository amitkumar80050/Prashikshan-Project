import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Briefcase, Building2, GraduationCap, MessageSquare, Users, X } from 'lucide-react';
import useDebounce from '../../hooks/useDebounce';
import { useLazyGlobalSearchQuery } from './searchApi';

const GROUP_META = {
  internships: { label: 'Internships', icon: Briefcase, pathPrefix: '/student/internships' },
  colleges: { label: 'Colleges', icon: GraduationCap, pathPrefix: '/college' },
  companies: { label: 'Companies', icon: Building2, pathPrefix: '/company' },
  forumThreads: { label: 'Forum threads', icon: MessageSquare, pathPrefix: '/forums' },
  mentors: { label: 'Mentors', icon: Users, pathPrefix: '/mentors' },
};

export default function GlobalSearchBar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const debouncedQuery = useDebounce(query, 350);
  const hasQuery = debouncedQuery.trim().length >= 2;

  const [triggerSearch, { data, isFetching }] = useLazyGlobalSearchQuery();

  useEffect(() => {
    if (hasQuery) triggerSearch(debouncedQuery);
  }, [debouncedQuery, hasQuery, triggerSearch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = data?.data;
  const totalResults = results?.totalResults || 0;

  const resultGroups = results
    ? Object.entries(GROUP_META)
        .map(([key, meta]) => ({ key, ...meta, items: results[key] || [] }))
        .filter((g) => g.items.length > 0)
    : [];

  const handleSelect = (group, item) => {
    setOpen(false);
    setQuery('');
    navigate(`${group.pathPrefix}/${item.id}`);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="flex items-center gap-2 rounded-card bg-ink-50 px-3 py-2 dark:bg-ink-800">
        <Search size={16} className="text-ink-300" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => query && setOpen(true)}
          placeholder="Search internships, colleges, companies…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-ink-300"
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} className="text-ink-300 hover:text-ink-700">
            <X size={14} />
          </button>
        )}
      </div>

      {open && hasQuery && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full min-w-[22rem] rounded-card border border-ink-100 bg-white shadow-lg dark:border-ink-800 dark:bg-ink-900">
          {isFetching ? (
            <p className="p-4 text-sm text-ink-500">Searching…</p>
          ) : totalResults === 0 ? (
            <p className="p-4 text-sm text-ink-300">No results for "{debouncedQuery}"</p>
          ) : (
            <div className="max-h-96 overflow-y-auto py-2">
              {resultGroups.map((group) => (
                <div key={group.key} className="mb-1">
                  <p className="flex items-center gap-1.5 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-ink-300">
                    <group.icon size={12} /> {group.label}
                  </p>
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(group, item)}
                      className="flex w-full flex-col items-start px-4 py-2 text-left hover:bg-ink-50 dark:hover:bg-ink-800"
                    >
                      <span className="text-sm text-ink-900 dark:text-white">{item.title}</span>
                      {item.subtitle && <span className="text-xs text-ink-400">{item.subtitle}</span>}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}