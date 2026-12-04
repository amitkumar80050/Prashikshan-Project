import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Plus,
  Search,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Filter,
  ShieldAlert,
  HelpCircle,
  Hash,
  X,
  Flame,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useGetForumQuestionsQuery,
  useGetForumStatsQuery,
  useGetForumTagsQuery,
} from './forumApi';
import QuestionCard from './components/QuestionCard';
import Button from '../../components/Button';

const CATEGORIES = [
  { id: 'all', label: 'All Discussions' },
  { id: 'tech_talk', label: 'Tech Talk' },
  { id: 'placements', label: 'Placements' },
  { id: 'internships', label: 'Internships' },
  { id: 'projects', label: 'Live Projects' },
  { id: 'academics', label: 'Academics' },
  { id: 'career', label: 'Career Guidance' },
  { id: 'general', label: 'General' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'votes', label: 'Top Voted' },
  { id: 'unanswered', label: 'Unanswered' },
  { id: 'active', label: 'Recently Active' },
];

export default function ForumsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUser = useSelector((state) => state.auth?.user);

  const selectedCategory = searchParams.get('category') || 'all';
  const selectedTag = searchParams.get('tag') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const searchQuery = searchParams.get('search') || '';

  const [localSearch, setLocalSearch] = useState(searchQuery);

  const isModerator =
    currentUser && ['super_admin', 'college_admin', 'moderator'].includes(currentUser.role);

  // Fetch Questions
  const queryParams = {
    page: currentPage,
    limit: 15,
    sort: currentSort,
    ...(selectedCategory !== 'all' ? { category: selectedCategory } : {}),
    ...(selectedTag ? { tag: selectedTag } : {}),
    ...(searchQuery ? { search: searchQuery } : {}),
  };

  const { data, isLoading, isFetching } = useGetForumQuestionsQuery(queryParams);
  const { data: stats } = useGetForumStatsQuery();
  const { data: popularTags = [] } = useGetForumTagsQuery();

  const questions = data?.questions || [];
  const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (localSearch.trim()) {
      next.set('search', localSearch.trim());
    } else {
      next.delete('search');
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const setCategory = (catId) => {
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    next.set('page', '1');
    setSearchParams(next);
  };

  const setSort = (sortId) => {
    const next = new URLSearchParams(searchParams);
    next.set('sort', sortId);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearTag = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('tag');
    next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-accent-900 to-ink-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles size={14} className="text-amber-300" />
              <span>Peer & Expert Knowledge Hub</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
              Community Discussion Forum
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Ask questions, share code solutions, explore placement preparation, and learn directly from peer students, mentors, and industry alumni.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isModerator && (
              <Link to="/forums/moderation">
                <Button
                  variant="outline"
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                >
                  <ShieldAlert size={16} /> Moderation Queue
                </Button>
              </Link>
            )}
            <Link to="/forums/ask">
              <Button variant="accent" className="bg-white text-indigo-900 hover:bg-indigo-50 shadow-lg font-semibold">
                <Plus size={16} /> Ask Question
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-white/10 pt-6">
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-sm">
            <p className="text-xs text-indigo-200">Total Questions</p>
            <p className="text-xl font-bold tabular-nums text-white mt-0.5">
              {stats?.totalQuestions || 0}
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-sm">
            <p className="text-xs text-indigo-200">Total Solutions</p>
            <p className="text-xl font-bold tabular-nums text-emerald-300 mt-0.5">
              {stats?.totalAnswers || 0}
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-sm">
            <p className="text-xs text-indigo-200">Solved Rate</p>
            <p className="text-xl font-bold tabular-nums text-amber-300 mt-0.5">
              {stats?.solvedRate || 0}%
            </p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 backdrop-blur-sm">
            <p className="text-xs text-indigo-200">Active Today</p>
            <p className="text-xl font-bold tabular-nums text-indigo-200 mt-0.5">
              {stats?.activeToday || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Feed + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Column (Feed) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search & Sort Controls */}
          <div className="rounded-2xl border border-ink-200/80 bg-paper p-4 shadow-sm space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search questions by keyword, topic, or code snippet..."
                className="w-full rounded-xl border border-ink-200 bg-paper pl-10 pr-24 py-2.5 text-sm text-ink-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-700 shadow-sm"
              >
                Search
              </button>
            </form>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    selectedCategory === cat.id
                      ? 'bg-accent-600 text-white shadow-sm'
                      : 'bg-ink-50 text-ink-600 hover:bg-ink-100 dark:bg-ink-800 dark:text-ink-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Active Tag Banner if filtered */}
            {selectedTag && (
              <div className="flex items-center justify-between rounded-lg bg-accent-50/80 px-3 py-1.5 text-xs text-accent-800 dark:bg-accent-950/40 dark:text-accent-300">
                <span className="flex items-center gap-1">
                  <Hash size={13} /> Filtered by tag: <span className="font-semibold">#{selectedTag}</span>
                </span>
                <button
                  type="button"
                  onClick={clearTag}
                  className="rounded p-0.5 hover:bg-accent-200/50 text-accent-700 dark:text-accent-300"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Sort Tabs */}
            <div className="flex items-center justify-between border-t border-ink-100 pt-3">
              <span className="text-xs text-ink-500 font-medium">
                {isLoading ? 'Loading questions...' : `${pagination.total} questions found`}
              </span>

              <div className="flex items-center gap-1">
                {SORT_OPTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSort(s.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      currentSort === s.id
                        ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900'
                        : 'text-ink-500 hover:text-ink-900 hover:bg-ink-100 dark:hover:bg-ink-800'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Question List */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-2xl border border-ink-100 bg-paper/60 animate-pulse" />
              ))}
            </div>
          ) : questions.length > 0 ? (
            <div className="space-y-3">
              {questions.map((q) => (
                <QuestionCard key={q._id} question={q} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                <HelpCircle size={24} />
              </div>
              <h3 className="font-semibold text-ink-900">No questions found</h3>
              <p className="text-xs text-ink-500 max-w-md mx-auto">
                No discussions match your current category or search criteria. Be the first to start this conversation!
              </p>
              <Link to="/forums/ask">
                <Button variant="accent" size="sm" className="mt-2">
                  <Plus size={14} /> Ask a Question
                </Button>
              </Link>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1 || isFetching}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(currentPage - 1));
                  setSearchParams(next);
                }}
              >
                Previous
              </Button>
              <span className="text-xs font-medium text-ink-600 tabular-nums px-2">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= pagination.totalPages || isFetching}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(currentPage + 1));
                  setSearchParams(next);
                }}
              >
                Next
              </Button>
            </div>
          )}
        </div>

        {/* Right Column (Popular Tags & Guidelines) */}
        <div className="space-y-4">
          {/* Ask Question Card */}
          <div className="rounded-2xl border border-accent-200 bg-accent-50/50 p-5 shadow-sm dark:border-accent-800 dark:bg-accent-950/20">
            <h3 className="font-semibold text-ink-900 text-sm">Have a technical doubt?</h3>
            <p className="text-xs text-ink-600 mt-1 leading-relaxed">
              Get answers and insights from experienced mentors, trainers, and peer students.
            </p>
            <Link to="/forums/ask" className="block mt-3">
              <Button variant="accent" className="w-full text-xs font-semibold py-2">
                <Plus size={14} /> Ask a Question
              </Button>
            </Link>
          </div>

          {/* Popular Tags Widget */}
          <div className="rounded-2xl border border-ink-200/80 bg-paper p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-1.5 font-semibold text-ink-900 text-sm">
              <Flame size={16} className="text-amber-500" />
              <span>Trending Tags</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {popularTags.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.set('tag', item.tag);
                    next.set('page', '1');
                    setSearchParams(next);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    selectedTag === item.tag
                      ? 'bg-accent-600 text-white'
                      : 'bg-ink-50 text-ink-700 hover:bg-accent-50 hover:text-accent-700 dark:bg-ink-800 dark:text-ink-300'
                  }`}
                >
                  <span>#{item.tag}</span>
                  <span className="text-[10px] opacity-70">({item.count})</span>
                </button>
              ))}
              {popularTags.length === 0 && (
                <p className="text-xs text-ink-400">No tags active yet.</p>
              )}
            </div>
          </div>

          {/* Community Guidelines */}
          <div className="rounded-2xl border border-ink-200/80 bg-paper p-5 shadow-sm space-y-2 text-xs text-ink-600">
            <h4 className="font-semibold text-ink-900 text-sm">Forum Etiquette</h4>
            <ul className="space-y-1.5 list-disc pl-4 text-ink-500">
              <li>Search before posting to avoid duplicate questions.</li>
              <li>Include reproducible code examples and error messages.</li>
              <li>Be respectful and constructive in feedback.</li>
              <li>Accept the most helpful answer to reward contributors!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
