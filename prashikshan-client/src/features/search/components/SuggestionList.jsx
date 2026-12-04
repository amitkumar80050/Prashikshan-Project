import React from 'react';
import {
  Clock,
  Trash2,
  ArrowRight,
  Briefcase,
  BookOpen,
  Trophy,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

const CATEGORY_ICON = {
  Jobs: Briefcase,
  Courses: BookOpen,
  Hackathons: Trophy,
  Discussions: MessageSquare,
};

export default function SuggestionList({
  suggestions = [],
  recentSearches = [],
  query = '',
  selectedIndex = -1,
  onSelectSuggestion,
  onSelectRecent,
  onClearRecent,
  isLoading = false,
}) {
  const showRecent = query.trim().length === 0 && recentSearches.length > 0;
  const showSuggestions = query.trim().length > 0;

  if (isLoading) {
    return (
      <div className="p-4 text-center text-xs text-ink-400 dark:text-ink-500 animate-pulse">
        Searching across Prashikshan...
      </div>
    );
  }

  // 1. Show Recent Searches if query is empty
  if (showRecent) {
    return (
      <div className="py-2">
        <div className="flex items-center justify-between px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500">
          <span className="flex items-center gap-1.5">
            <Clock size={12} /> Recent Searches
          </span>
          {onClearRecent && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearRecent();
              }}
              className="hover:text-red-500 transition-colors lowercase font-normal"
            >
              clear all
            </button>
          )}
        </div>

        <div className="mt-1 flex flex-col">
          {recentSearches.map((item, idx) => (
            <button
              key={item._id || item.query || idx}
              type="button"
              onClick={() => onSelectRecent(item.query)}
              className="flex items-center justify-between px-4 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800/80 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Clock size={13} className="text-ink-400 shrink-0" />
                <span className="truncate">{item.query}</span>
              </span>
              <ArrowRight size={12} className="text-ink-300 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 2. Show Live Suggestions
  if (showSuggestions) {
    if (suggestions.length === 0) {
      return (
        <div className="p-4 text-center text-xs text-ink-400 dark:text-ink-500">
          No instant suggestions found. Press <kbd className="rounded bg-ink-100 px-1 py-0.5 font-mono text-[10px] text-ink-700 dark:bg-ink-800 dark:text-ink-300">Enter</kbd> to search everything.
        </div>
      );
    }

    return (
      <div className="py-2">
        <div className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500 flex items-center gap-1.5">
          <Sparkles size={12} className="text-primary-500" /> Suggestions
        </div>

        <div className="mt-1 flex flex-col">
          {suggestions.map((item, idx) => {
            const Icon = CATEGORY_ICON[item.category] || Sparkles;
            const isSelected = selectedIndex === idx;

            return (
              <button
                key={item.id || idx}
                type="button"
                onClick={() => onSelectSuggestion(item)}
                className={`flex items-center justify-between px-4 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 font-medium'
                    : 'text-ink-800 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                    <Icon size={12} />
                  </span>
                  <span className="truncate">{item.text}</span>
                </div>

                <span className="ml-2 shrink-0 rounded-md bg-ink-100/70 px-2 py-0.5 text-[10px] text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                  {item.category || item.type}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
