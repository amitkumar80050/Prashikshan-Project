import React from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Briefcase,
  BookOpen,
  FolderGit2,
  Trophy,
  Calendar,
  MessageSquare,
  GraduationCap,
  Users,
  Layers,
  MapPin,
  ArrowUpDown,
} from 'lucide-react';

const SCOPE_CONFIG = [
  { id: 'all', label: 'All Results', icon: Layers },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'internships', label: 'Internships', icon: Briefcase },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'hackathons', label: 'Hackathons', icon: Trophy },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'forums', label: 'Discussions', icon: MessageSquare },
  { id: 'alumni', label: 'Alumni', icon: GraduationCap },
  { id: 'mentors', label: 'Mentors', icon: Users },
];

export default function FilterPanel({
  selectedType = 'all',
  onSelectType,
  sort = 'relevance',
  onSortChange,
  location = '',
  onLocationChange,
  category = '',
  onCategoryChange,
  counts = {},
  onResetFilters,
}) {
  const hasActiveFilters =
    selectedType !== 'all' || sort !== 'relevance' || location.trim() !== '' || category.trim() !== '';

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-6">
      {/* Header with Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-ink-100 dark:border-ink-800">
        <div className="flex items-center gap-2 text-ink-900 dark:text-white font-semibold text-sm">
          <SlidersHorizontal size={16} className="text-primary-500" />
          <span>Search Filters</span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-red-500 transition-colors"
          >
            <RotateCcw size={12} />
            Reset
          </button>
        )}
      </div>

      {/* Scope / Category Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500">
          Result Category
        </label>
        <div className="flex flex-col space-y-1">
          {SCOPE_CONFIG.map((scope) => {
            const Icon = scope.icon;
            const isSelected = selectedType === scope.id;
            const count = counts?.[scope.id];

            return (
              <button
                key={scope.id}
                type="button"
                onClick={() => onSelectType(scope.id)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 font-semibold shadow-xs'
                    : 'text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800/60'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon
                    size={14}
                    className={isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-ink-400'}
                  />
                  {scope.label}
                </span>

                {count !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/60 dark:text-primary-200'
                        : 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sorting */}
      <div className="space-y-2 pt-2 border-t border-ink-100 dark:border-ink-800">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500">
          <ArrowUpDown size={12} />
          Sort Order
        </label>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-800 outline-none transition focus:border-primary-500 focus:ring-1 focus:ring-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
        >
          <option value="relevance">Best Match (Relevance)</option>
          <option value="newest">Recently Published (Newest)</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Location Filter */}
      <div className="space-y-2 pt-2 border-t border-ink-100 dark:border-ink-800">
        <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500">
          <MapPin size={12} />
          Location
        </label>
        <input
          type="text"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          placeholder="e.g. Bangalore, Remote, Delhi"
          className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-800 placeholder:text-ink-400 outline-none transition focus:border-primary-500 focus:ring-1 focus:ring-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:placeholder:text-ink-500"
        />
      </div>

      {/* Category / Domain Filter */}
      <div className="space-y-2 pt-2 border-t border-ink-100 dark:border-ink-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500">
          Domain / Tag
        </label>
        <input
          type="text"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          placeholder="e.g. cloud, ai, tech_talk"
          className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-800 placeholder:text-ink-400 outline-none transition focus:border-primary-500 focus:ring-1 focus:ring-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:placeholder:text-ink-500"
        />
      </div>
    </aside>
  );
}
