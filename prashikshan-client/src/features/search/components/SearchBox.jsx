import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2, Command } from 'lucide-react';
import useDebounce from '../../../hooks/useDebounce';
import {
  useLazyGetSuggestionsQuery,
  useGetRecentSearchesQuery,
  useClearRecentSearchesMutation,
} from '../searchApi';
import SuggestionList from './SuggestionList';

export default function SearchBox({
  initialQuery = '',
  placeholder = 'Search jobs, internships, courses, hackathons, alumni...',
  onSearchSubmit,
  autoNavigate = true,
  className = '',
  size = 'md', // 'sm' | 'md' | 'lg'
}) {
  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const debouncedQuery = useDebounce(query, 250);

  // Suggestions RTK Query
  const [triggerSuggestions, { data: suggestionsData, isFetching: isSuggestionsLoading }] =
    useLazyGetSuggestionsQuery();

  // Recent Searches RTK Query
  const { data: recentData } = useGetRecentSearchesQuery();
  const [clearRecent] = useClearRecentSearchesMutation();

  const suggestions = suggestionsData?.data?.suggestions || [];
  const recentSearches = recentData?.data || [];

  // Update query when initialQuery prop changes
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length >= 1) {
      triggerSuggestions(debouncedQuery.trim());
    }
  }, [debouncedQuery, triggerSuggestions]);

  // Keyboard shortcut (Ctrl+K or ⌘K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExecuteSearch = (searchQuery) => {
    const trimmed = searchQuery.trim();
    setIsOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else if (autoNavigate) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        handleSelectSuggestion(suggestions[selectedIndex]);
      } else {
        handleExecuteSearch(query);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSelectSuggestion = (item) => {
    setIsOpen(false);
    setQuery(item.text);
    if (item.type === 'job') navigate(`/jobs/${item.id}`);
    else if (item.type === 'internship') navigate(`/internships/${item.id}`);
    else if (item.type === 'course') navigate(`/courses/${item.id}`);
    else if (item.type === 'hackathon') navigate(`/hackathons/${item.id}`);
    else if (item.type === 'forum') navigate(`/forums/${item.id}`);
    else handleExecuteSearch(item.text);
  };

  const handleSelectRecent = (recentQuery) => {
    setQuery(recentQuery);
    handleExecuteSearch(recentQuery);
  };

  const sizeClasses = {
    sm: 'py-1.5 px-3 text-xs',
    md: 'py-2.5 px-4 text-sm',
    lg: 'py-3.5 px-5 text-base',
  }[size] || 'py-2.5 px-4 text-sm';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div
        className={`flex items-center gap-2.5 rounded-xl border border-ink-200 bg-white shadow-xs transition-all focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-900 ${sizeClasses}`}
      >
        <Search size={18} className="text-ink-400 shrink-0" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent text-ink-900 placeholder:text-ink-400 outline-none dark:text-white dark:placeholder:text-ink-500"
        />

        {isSuggestionsLoading && (
          <Loader2 size={16} className="animate-spin text-primary-500 shrink-0" />
        )}

        {query && !isSuggestionsLoading && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="text-ink-400 hover:text-ink-600 dark:hover:text-ink-200 transition-colors shrink-0"
            aria-label="Clear query"
          >
            <X size={15} />
          </button>
        )}

        {/* Keyboard shortcut hint */}
        {!query && (
          <div className="hidden sm:flex items-center gap-0.5 rounded border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-medium text-ink-400 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-400">
            <Command size={10} />
            <span>K</span>
          </div>
        )}
      </div>

      {/* Suggestions and Recents Popover */}
      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full rounded-xl border border-ink-200 bg-white shadow-xl backdrop-blur-md dark:border-ink-700 dark:bg-ink-900/95 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          <SuggestionList
            suggestions={suggestions}
            recentSearches={recentSearches}
            query={query}
            selectedIndex={selectedIndex}
            onSelectSuggestion={handleSelectSuggestion}
            onSelectRecent={handleSelectRecent}
            onClearRecent={() => clearRecent()}
            isLoading={isSuggestionsLoading}
          />

          {query.trim().length > 0 && (
            <div className="border-t border-ink-100 bg-ink-50/70 px-4 py-2 text-right dark:border-ink-800 dark:bg-ink-800/40">
              <button
                type="button"
                onClick={() => handleExecuteSearch(query)}
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
              >
                Search all results for "{query}" &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
