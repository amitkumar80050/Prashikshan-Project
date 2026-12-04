import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, MapPin, IndianRupee, SlidersHorizontal, Clock3, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { useGetJobsQuery } from './jobApi';
import FilterPanel from '../../components/FilterPanel';
import BookmarkButton from '../bookmarks/BookmarkButton';
import Button from '../../components/Button';

const FILTER_FIELDS = [
  {
    key: 'jobType',
    label: 'Job type',
    type: 'select',
    options: [
      { value: 'full-time', label: 'Full-time' },
      { value: 'part-time', label: 'Part-time' },
      { value: 'contract', label: 'Contract' },
      { value: 'remote', label: 'Remote' },
    ],
  },
  {
    key: 'workMode',
    label: 'Work mode',
    type: 'select',
    options: [
      { value: 'remote', label: 'Remote' },
      { value: 'onsite', label: 'Onsite' },
      { value: 'hybrid', label: 'Hybrid' },
    ],
  },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'City' },
  { key: 'skills', label: 'Skills', type: 'text', placeholder: 'React, SQL' },
  { key: 'experience', label: 'Experience (years)', type: 'range', min: '0', max: '20' },
  { key: 'salary', label: 'Salary (LPA)', type: 'range', min: '0', max: '100' },
];

const FILTER_STORAGE_KEY = 'jobs.filters';
const SEARCH_STORAGE_KEY = 'jobs.search';

function readStoredFilters() {
  try {
    return JSON.parse(sessionStorage.getItem(FILTER_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export default function JobBoard() {
  const [search, setSearch] = useState(() => sessionStorage.getItem(SEARCH_STORAGE_KEY) || '');
  const [filters, setFilters] = useState(readStoredFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    sessionStorage.setItem(SEARCH_STORAGE_KEY, search);
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters));
  }, [search, filters]);

  const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  const query = {
    search,
    ...cleanFilters,
    minSalary: filters.salaryMin,
    maxSalary: filters.salaryMax,
    minExperience: filters.experienceMin,
    maxExperience: filters.experienceMax,
    page,
    limit: 12,
  };
  delete query.salaryMin;
  delete query.salaryMax;
  delete query.experienceMin;
  delete query.experienceMax;

  const { data, isLoading, isFetching, isError, refetch } = useGetJobsQuery(query);
  const jobs = data?.items || [];
  const meta = data?.meta;
  const activeFilters = Object.values(filters).filter(Boolean).length;

  const updateSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const updateFilters = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  return (
    <div className="flex gap-6">
      <div className="flex-1">
        <div className="mb-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-teal-800 p-6 text-white shadow-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-100">career opportunities</p>
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-semibold">Find your next role</h1>
              <p className="mt-1 text-sm text-slate-200">Explore open roles from verified employers.</p>
            </div>
            <p className="text-sm text-slate-100">{meta?.total ?? jobs.length} open roles</p>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="flex max-w-2xl flex-1 items-center gap-2 rounded-card border border-ink-100 bg-paper px-3 py-2">
          <Search size={16} className="text-ink-300" />
          <input
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
            placeholder="Search by title or skill..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-300"
          />
          </div>
          <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal size={16} /> Filters {activeFilters ? `(${activeFilters})` : ''}
          </Button>
        </div>

        {isError && (
          <div role="alert" className="mb-4 flex items-center justify-between rounded-card border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <span>Could not load job listings.</span>
            <button type="button" onClick={refetch} className="inline-flex items-center gap-1 font-medium underline"><RotateCw size={13} /> Retry</button>
          </div>
        )}

        {isLoading ? (
          <p className="text-ink-500">Loading jobs…</p>
        ) : (
          <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${isFetching ? 'opacity-60' : ''}`}>
            {jobs.map((job) => (
              <div key={job._id} className="rounded-card border border-ink-100 bg-paper p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-lg">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-700">
                    <Briefcase size={16} />
                    <span className="text-xs font-medium uppercase tracking-wide">{job.jobType?.replace('-', ' ') || 'Full-time'}</span>
                  </div>
                  <BookmarkButton id={job._id} type="job" title={job.title} subtitle={job.company?.name} path={`/jobs/${job._id}`} />
                </div>
                <Link to={`/jobs/${job._id}`}>
                  <h3 className="mb-1 font-display text-base font-semibold text-ink-900 hover:underline">{job.title}</h3>
                </Link>
                <p className="mb-3 text-sm text-ink-500">{job.company?.name || 'Hiring company'}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> {job.location || 'Location flexible'}{job.workMode ? ` · ${job.workMode}` : ''}
                  </span>
                  {job.salaryRange?.min != null && job.salaryRange?.max != null && (
                    <span className="flex items-center gap-1">
                      <IndianRupee size={12} /> {(job.salaryRange.min / 100000).toFixed(1)}-{(job.salaryRange.max / 100000).toFixed(1)} LPA
                    </span>
                  )}
                  {job.experienceRequired && <span className="flex items-center gap-1"><Clock3 size={12} /> {job.experienceRequired.min || 0}-{job.experienceRequired.max || 0} yrs</span>}
                </div>
                {!!job.skillsRequired?.length && <div className="mt-4 flex flex-wrap gap-1.5">{job.skillsRequired.slice(0, 4).map((skill) => <span key={skill} className="rounded-full bg-ink-50 px-2 py-1 text-[10px] text-ink-600">{skill}</span>)}</div>}
              </div>
            ))}
            {jobs.length === 0 && !isError && <p className="text-ink-500">No open positions match your filters.</p>}
          </div>
        )}

        {(meta?.totalPages || 0) > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-ink-100 pt-4">
            <span className="text-xs text-ink-500">Page {meta.page} of {meta.totalPages}</span>
            <div className="flex gap-2">
              <Button variant="outline" disabled={page <= 1 || isFetching} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={15} /> Previous</Button>
              <Button variant="outline" disabled={page >= meta.totalPages || isFetching} onClick={() => setPage((current) => current + 1)}>Next <ChevronRight size={15} /></Button>
            </div>
          </div>
        )}
      </div>

      <FilterPanel
        fields={FILTER_FIELDS}
        values={filters}
        onChange={updateFilters}
        onClear={() => updateFilters({})}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
      />
    </div>
  );
}