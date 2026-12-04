import { Search, SlidersHorizontal, Star, X } from 'lucide-react';

const POPULAR_DOMAINS = [
  'React',
  'Node.js',
  'Python',
  'AI / ML',
  'System Design',
  'Cloud & DevOps',
  'Career Guidance',
  'Data Science',
];

export default function SearchFilter({
  search,
  onSearchChange,
  selectedExpertise,
  onExpertiseChange,
  minRating,
  onMinRatingChange,
  availableOnly,
  onAvailableOnlyChange,
  onReset,
  totalCount,
}) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Main search */}
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by mentor name, role, company, or keywords..."
            className="w-full rounded-xl border border-ink-100 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder-ink-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Rating filter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-ink-100 bg-white px-3 py-2 text-xs font-medium text-ink-700">
            <Star size={14} className="text-amber-500 fill-amber-500" />
            <select
              value={minRating}
              onChange={(e) => onMinRatingChange(e.target.value)}
              className="bg-transparent text-xs text-ink-800 outline-none cursor-pointer"
            >
              <option value="">Any rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.0">4.0+ Stars</option>
              <option value="3.5">3.5+ Stars</option>
            </select>
          </div>

          {/* Availability toggle */}
          <label className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white px-3 py-2 text-xs font-medium text-ink-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => onAvailableOnlyChange(e.target.checked)}
              className="h-4 w-4 rounded border-ink-200 accent-violet-600"
            />
            <span>Available now</span>
          </label>

          {(search || selectedExpertise || minRating || availableOnly) && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-xl border border-ink-100 px-3 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50 hover:text-ink-900 transition"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Expertise quick tags */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-ink-50">
        <span className="flex items-center gap-1 text-xs font-medium text-ink-500 mr-1">
          <SlidersHorizontal size={13} /> Expertise:
        </span>
        {POPULAR_DOMAINS.map((domain) => {
          const isSelected = selectedExpertise.toLowerCase() === domain.toLowerCase();
          return (
            <button
              key={domain}
              type="button"
              onClick={() => onExpertiseChange(isSelected ? '' : domain)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                isSelected
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-ink-50 text-ink-600 hover:bg-violet-50 hover:text-violet-700'
              }`}
            >
              {domain}
            </button>
          );
        })}
        {typeof totalCount === 'number' && (
          <span className="ml-auto text-xs font-semibold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">
            {totalCount} mentor{totalCount === 1 ? '' : 's'} available
          </span>
        )}
      </div>
    </div>
  );
}
