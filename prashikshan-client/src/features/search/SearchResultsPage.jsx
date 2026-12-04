import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  AlertCircle,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { useSearchQuery } from './searchApi';
import SearchBox from './components/SearchBox';
import FilterPanel from './components/FilterPanel';
import ResultCard from './components/ResultCard';
import Pagination from './components/Pagination';

const POPULAR_TAGS = [
  'React',
  'Node.js',
  'Python',
  'AI & ML',
  'Cloud Architecture',
  'Remote',
  'DevOps',
  'Data Science',
];

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read state from URL
  const q = searchParams.get('q') || '';
  const type = searchParams.get('type') || 'all';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const sort = searchParams.get('sort') || 'relevance';
  const location = searchParams.get('location') || '';
  const category = searchParams.get('category') || '';

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // RTK Query hook
  const { data, isFetching, isError, error } = useSearchQuery({
    q,
    type,
    page,
    limit: 15,
    sort,
    location: location || undefined,
    category: category || undefined,
  });

  const searchData = data?.data || [];
  const meta = data?.meta || {};
  const counts = meta.counts || {};
  const total = meta.total || 0;
  const totalPages = meta.totalPages || 1;

  // Sync helpers
  const updateParams = (newParams) => {
    const updated = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '' || (k === 'type' && v === 'all') || (k === 'page' && v === 1) || (k === 'sort' && v === 'relevance')) {
        updated.delete(k);
      } else {
        updated.set(k, String(v));
      }
    });
    setSearchParams(updated);
  };

  const handleQuerySubmit = (newQuery) => {
    updateParams({ q: newQuery, page: 1 });
  };

  const handleSelectType = (newType) => {
    updateParams({ type: newType, page: 1 });
  };

  const handleSortChange = (newSort) => {
    updateParams({ sort: newSort, page: 1 });
  };

  const handleLocationChange = (newLocation) => {
    updateParams({ location: newLocation, page: 1 });
  };

  const handleCategoryChange = (newCategory) => {
    updateParams({ category: newCategory, page: 1 });
  };

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchParams(q ? { q } : {});
  };

  const handleQuickTag = (tag) => {
    updateParams({ q: tag, page: 1 });
  };

  return (
    <div className="min-h-screen bg-ink-50/50 py-8 px-4 sm:px-6 lg:px-8 dark:bg-ink-950/40">
      <div className="mx-auto max-w-7xl">
        {/* Top Header Hero */}
        <div className="mb-8 rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900/80 backdrop-blur-sm">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600 dark:bg-primary-950/60 dark:text-primary-400 mb-3">
              <Sparkles size={14} /> Unified Platform Search
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
              Discover Everything on Prashikshan
            </h1>
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
              One searchable entry point across Jobs, Internships, Courses, Hackathons, Projects, Alumni, and Discussions.
            </p>

            {/* Main Search Input */}
            <div className="mt-6">
              <SearchBox
                initialQuery={q}
                onSearchSubmit={handleQuerySubmit}
                placeholder="Search by keyword, skill, topic, college, or role..."
                size="lg"
              />
            </div>

            {/* Popular trending pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
              <span className="flex items-center gap-1 text-ink-400 dark:text-ink-500 font-medium">
                <TrendingUp size={12} /> Popular:
              </span>
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleQuickTag(tag)}
                  className="rounded-full border border-ink-200 bg-white px-2.5 py-0.5 text-xs text-ink-600 hover:border-primary-400 hover:text-primary-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:border-primary-500 dark:hover:text-primary-400 transition"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Layout with Left Filter Sidebar and Main Results */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Mobile Filter Toggle */}
          <div className="flex w-full items-center justify-between lg:hidden rounded-xl border border-ink-200 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
            <span className="text-sm font-semibold text-ink-800 dark:text-ink-200">
              Filters & Categories
            </span>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink-100 px-3 py-1.5 text-xs font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <SlidersHorizontal size={14} />
              {mobileFilterOpen ? 'Hide' : 'Show'}
            </button>
          </div>

          {/* Desktop Filter Panel */}
          <div className={`w-full lg:w-72 shrink-0 ${mobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs dark:border-ink-800 dark:bg-ink-900 sticky top-20">
              <FilterPanel
                selectedType={type}
                onSelectType={handleSelectType}
                sort={sort}
                onSortChange={handleSortChange}
                location={location}
                onLocationChange={handleLocationChange}
                category={category}
                onCategoryChange={handleCategoryChange}
                counts={counts}
                onResetFilters={handleResetFilters}
              />
            </div>
          </div>

          {/* Main Results Column */}
          <main className="flex-1 min-w-0 w-full space-y-6">
            {/* Results Status Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-ink-100 dark:border-ink-800">
              <div>
                <h2 className="text-base font-semibold text-ink-900 dark:text-white">
                  {q ? (
                    <>
                      Results for <span className="text-primary-600 dark:text-primary-400">"{q}"</span>
                    </>
                  ) : (
                    'All Platform Catalog'
                  )}
                </h2>
                <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
                  {total} {total === 1 ? 'result' : 'results'} discovered across verified entities
                </p>
              </div>

              {/* Active Badges */}
              {(type !== 'all' || location || category || sort !== 'relevance') && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {type !== 'all' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-medium text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                      Type: {type}
                      <button type="button" onClick={() => handleSelectType('all')}>
                        <X size={10} />
                      </button>
                    </span>
                  )}
                  {location && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                      Location: {location}
                      <button type="button" onClick={() => handleLocationChange('')}>
                        <X size={10} />
                      </button>
                    </span>
                  )}
                  {category && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                      Category: {category}
                      <button type="button" onClick={() => handleCategoryChange('')}>
                        <X size={10} />
                      </button>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-[11px] text-ink-400 hover:text-red-500 underline ml-1"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Error State */}
            {isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/40 text-red-700 dark:text-red-300 flex items-start gap-3">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold">Search request encountered an error</p>
                  <p className="mt-0.5">
                    {error?.data?.message || 'Unable to connect to search service. Please try again.'}
                  </p>
                </div>
              </div>
            )}

            {/* Loading Skeleton State */}
            {isFetching && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-44 rounded-xl border border-ink-100 bg-white p-5 animate-pulse dark:border-ink-800 dark:bg-ink-900"
                  >
                    <div className="flex justify-between mb-4">
                      <div className="h-4 w-20 bg-ink-100 dark:bg-ink-800 rounded" />
                      <div className="h-3 w-16 bg-ink-100 dark:bg-ink-800 rounded" />
                    </div>
                    <div className="flex gap-3">
                      <div className="h-10 w-10 bg-ink-100 dark:bg-ink-800 rounded-xl shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 bg-ink-100 dark:bg-ink-800 rounded" />
                        <div className="h-3 w-1/2 bg-ink-100 dark:bg-ink-800 rounded" />
                      </div>
                    </div>
                    <div className="h-3 w-full bg-ink-100 dark:bg-ink-800 rounded mt-4" />
                    <div className="h-3 w-4/5 bg-ink-100 dark:bg-ink-800 rounded mt-2" />
                  </div>
                ))}
              </div>
            )}

            {/* Results Grid */}
            {!isFetching && searchData.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchData.map((item) => (
                  <ResultCard key={`${item.type}-${item.id}`} item={item} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isFetching && searchData.length === 0 && !isError && (
              <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center dark:border-ink-800 dark:bg-ink-900/60">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400 mb-4">
                  <Search size={26} />
                </div>
                <h3 className="text-base font-semibold text-ink-900 dark:text-white">
                  No matching results found
                </h3>
                <p className="mt-1 text-xs text-ink-500 dark:text-ink-400 max-w-md mx-auto">
                  {q
                    ? `We couldn't find any items matching "${q}". Try checking spelling, using broader search terms, or resetting filters.`
                    : 'Select a filter or search term to discover relevant opportunities.'}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-500 transition"
                  >
                    Clear All Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => updateParams({ type: 'all', q: '' })}
                    className="rounded-lg border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200 transition"
                  >
                    Browse All Catalog
                  </button>
                </div>
              </div>
            )}

            {/* Pagination */}
            {!isFetching && searchData.length > 0 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={15}
                onPageChange={handlePageChange}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
