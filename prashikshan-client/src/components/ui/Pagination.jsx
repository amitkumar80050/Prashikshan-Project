import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}) {
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  // Build page numbers window
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      let start = Math.max(1, currentPage - 2);
      let end = Math.min(totalPages, currentPage + 2);

      if (currentPage <= 3) {
        start = 1;
        end = 5;
      } else if (currentPage >= totalPages - 2) {
        start = totalPages - 4;
        end = totalPages;
      }

      if (start > 1) {
        pages.push(1);
        if (start > 2) pages.push('...');
      }

      for (let i = start; i <= end; i++) pages.push(i);

      if (end < totalPages) {
        if (end < totalPages - 1) pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-600 dark:text-ink-300 ${className}`}
    >
      {/* Item counts */}
      <div className="text-ink-500 dark:text-ink-400">
        {totalItems !== undefined ? (
          <span>
            Showing <strong className="font-semibold text-ink-900 dark:text-white">{(currentPage - 1) * (pageSize || 10) + 1}</strong> to{' '}
            <strong className="font-semibold text-ink-900 dark:text-white">
              {Math.min(currentPage * (pageSize || 10), totalItems)}
            </strong>{' '}
            of <strong className="font-semibold text-ink-900 dark:text-white">{totalItems}</strong> entries
          </span>
        ) : (
          <span>
            Page <strong className="font-semibold text-ink-900 dark:text-white">{currentPage}</strong> of{' '}
            <strong className="font-semibold text-ink-900 dark:text-white">{totalPages || 1}</strong>
          </span>
        )}
      </div>

      {/* Pagination controls */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange?.(1)}
          aria-label="First page"
          className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40 disabled:pointer-events-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
        >
          <ChevronsLeft size={14} />
        </button>

        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange?.(currentPage - 1)}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40 disabled:pointer-events-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
        >
          <ChevronLeft size={14} />
        </button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-2 text-ink-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === currentPage ? 'page' : undefined}
              onClick={() => onPageChange?.(p)}
              className={`h-8 min-w-[32px] px-2 rounded-lg font-semibold transition-all duration-150 ${
                p === currentPage
                  ? 'bg-primary-600 text-white shadow-xs dark:bg-primary-500'
                  : 'border border-ink-200 bg-white text-ink-700 hover:bg-ink-100 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange?.(currentPage + 1)}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40 disabled:pointer-events-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
        >
          <ChevronRight size={14} />
        </button>

        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange?.(totalPages)}
          aria-label="Last page"
          className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-40 disabled:pointer-events-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800"
        >
          <ChevronsRight size={14} />
        </button>
      </div>
    </nav>
  );
}
