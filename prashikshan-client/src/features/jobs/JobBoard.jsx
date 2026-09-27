import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, MapPin, IndianRupee, SlidersHorizontal } from 'lucide-react';
import { useGetJobsQuery } from './jobApi';
import FilterPanel from '../../components/FilterPanel';
import BookmarkButton from '../bookmarks/BookmarkButton';
import Button from '../../components/Button';

const FILTER_FIELDS = [
  {
    key: 'employmentType',
    label: 'Employment type',
    type: 'select',
    options: [
      { value: 'full_time', label: 'Full-time' },
      { value: 'part_time', label: 'Part-time' },
      { value: 'contract', label: 'Contract' },
    ],
  },
  {
    key: 'mode',
    label: 'Work mode',
    type: 'select',
    options: [
      { value: 'remote', label: 'Remote' },
      { value: 'onsite', label: 'Onsite' },
      { value: 'hybrid', label: 'Hybrid' },
    ],
  },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'City' },
];

export default function JobBoard() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
  const { data, isLoading } = useGetJobsQuery({ search, ...cleanFilters, page: 1, limit: 20 });

  return (
    <div className="flex gap-6">
      <div className="flex-1">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-semibold text-ink-900">Job Board</h1>
          <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal size={16} /> Filters
          </Button>
        </div>

        <div className="mb-6 flex items-center gap-2 rounded-card border border-ink-100 bg-paper px-3 py-2 max-w-md">
          <Search size={16} className="text-ink-300" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or skill..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-300"
          />
        </div>

        {isLoading ? (
          <p className="text-ink-500">Loading jobs…</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(data?.items || []).map((job) => (
              <div key={job._id} className="rounded-card border border-ink-100 bg-paper p-5 shadow-card transition-colors hover:border-ink-300">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-600">
                    <Briefcase size={16} />
                    <span className="text-xs font-medium uppercase tracking-wide">{job.employmentType?.replace('_', ' ')}</span>
                  </div>
                  <BookmarkButton id={job._id} type="job" title={job.title} subtitle={job.companyId?.name} path={`/jobs/${job._id}`} />
                </div>
                <Link to={`/jobs/${job._id}`}>
                  <h3 className="mb-1 font-display text-base font-semibold text-ink-900 hover:underline">{job.title}</h3>
                </Link>
                <p className="mb-3 text-sm text-ink-500">{job.companyId?.name}</p>
                <div className="flex items-center gap-4 text-xs text-ink-300">
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> {job.location || job.mode}
                  </span>
                  {job.salaryRange?.min && (
                    <span className="flex items-center gap-1">
                      <IndianRupee size={12} /> {job.salaryRange.min / 100000}-{job.salaryRange.max / 100000} LPA
                    </span>
                  )}
                </div>
              </div>
            ))}
            {(data?.items || []).length === 0 && <p className="text-ink-500">No open positions match your filters.</p>}
          </div>
        )}
      </div>

      <FilterPanel
        fields={FILTER_FIELDS}
        values={filters}
        onChange={setFilters}
        onClear={() => setFilters({})}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
      />
    </div>
  );
}