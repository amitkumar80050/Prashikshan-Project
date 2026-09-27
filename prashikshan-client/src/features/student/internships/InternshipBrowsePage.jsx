import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, MapPin, Clock, IndianRupee, SlidersHorizontal, X } from 'lucide-react';
import { useListInternshipsQuery } from '../../internships/internshipsApi';
import { SkeletonCard } from '../../../components/ui/Skeleton';
import BookmarkButton from '../../../components/ui/BookmarkButton';

const LOCATION_MODES = ['', 'remote', 'onsite', 'hybrid'];

export default function InternshipBrowsePage() {
  const [filters, setFilters] = useState({ search: '', location: '', minCgpa: '', skills: '' });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data, isLoading, isError } = useListInternshipsQuery({
    search: filters.search,
    location: filters.location || undefined,
    minCgpa: filters.minCgpa || undefined,
    skills: filters.skills || undefined,
  });

  const activeFilterCount = [filters.location, filters.minCgpa, filters.skills].filter(Boolean).length;

  const clearFilters = () => setFilters((f) => ({ ...f, location: '', minCgpa: '', skills: '' }));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            placeholder="Search internships by title or skill..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            className="w-full rounded-card border border-ink-100 py-2 pl-9 pr-3 text-sm outline-none focus:border-ink-500 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          className="flex items-center justify-center gap-2 rounded-card border border-ink-100 px-4 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
        >
          <SlidersHorizontal size={16} />
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>
      </div>

      {filtersOpen && (
        <div className="mb-6 flex flex-wrap items-end gap-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <div>
            <label className="mb-1 block text-xs text-ink-400">Location mode</label>
            <select
              value={filters.location}
              onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
              className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
            >
              {LOCATION_MODES.map((m) => (
                <option key={m} value={m}>{m ? m.charAt(0).toUpperCase() + m.slice(1) : 'All locations'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-400">Min CGPA eligible</label>
            <input
              type="number"
              step="0.1"
              placeholder="e.g. 7.0"
              value={filters.minCgpa}
              onChange={(e) => setFilters((f) => ({ ...f, minCgpa: e.target.value }))}
              className="w-28 rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-400">Skills (comma separated)</label>
            <input
              type="text"
              placeholder="React, Node.js"
              value={filters.skills}
              onChange={(e) => setFilters((f) => ({ ...f, skills: e.target.value }))}
              className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
            />
          </div>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-red-600 hover:underline">
              <X size={12} /> Clear filters
            </button>
          )}
        </div>
      )}

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {isError && <p className="text-sm text-red-600">Failed to load internships. Please try again.</p>}

      {data && data.data.length === 0 && (
        <p className="text-sm text-ink-400">No internships match your filters right now.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.data.map((internship) => (
          <div
            key={internship._id}
            className="rounded-card border border-ink-100 bg-white p-4 transition hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-accent-600">
                <Briefcase size={14} />
                {internship.company?.name}
                {internship.company?.isVerified && (
                  <span className="rounded-full bg-green-50 px-1.5 py-0.5 text-[10px] text-green-700 dark:bg-green-900/20 dark:text-green-400">
                    Verified
                  </span>
                )}
              </div>
              <BookmarkButton targetType="Internship" targetId={internship._id} />
            </div>

            <Link to={`/student/internships/${internship._id}`}>
              <h3 className="mb-2 font-semibold hover:underline">{internship.title}</h3>
              <div className="space-y-1 text-xs text-ink-500">
                <div className="flex items-center gap-1">
                  <MapPin size={13} /> {internship.location?.mode} {internship.location?.city && `· ${internship.location.city}`}
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={13} /> {internship.duration?.value} {internship.duration?.unit}
                </div>
                {internship.stipend?.isPaid && (
                  <div className="flex items-center gap-1">
                    <IndianRupee size={13} /> {internship.stipend.amount}/month
                  </div>
                )}
                {internship.applicationDeadline && (
                  <div className="text-[11px] text-ink-400">
                    Apply by {new Date(internship.applicationDeadline).toLocaleDateString()}
                  </div>
                )}
              </div>
              {internship.skillsRequired?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {internship.skillsRequired.slice(0, 3).map((s) => (
                    <span key={s} className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] dark:bg-ink-800">{s}</span>
                  ))}
                </div>
              )}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
