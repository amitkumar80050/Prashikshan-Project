export function SkeletonBox({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-ink-200/80 dark:bg-ink-800/80 ${className}`}
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2.5 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBox
          key={i}
          className={`h-3.5 ${i === lines - 1 ? 'w-3/5' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div
      className={`rounded-xl border border-ink-100 p-5 dark:border-ink-800 bg-white dark:bg-ink-900 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <SkeletonBox className="h-4 w-1/3" />
        <SkeletonBox className="h-8 w-8 rounded-xl" />
      </div>
      <SkeletonBox className="mb-2 h-7 w-2/5" />
      <SkeletonBox className="h-3 w-1/2" />
    </div>
  );
}

export function SkeletonAvatar({ size = 36 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="animate-pulse rounded-full bg-ink-200 dark:bg-ink-800 shrink-0"
    />
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-3 rounded-xl border border-ink-100 p-4 dark:border-ink-800 bg-white dark:bg-ink-900">
      <div className="flex gap-4 border-b border-ink-100 pb-3 dark:border-ink-800">
        {Array.from({ length: cols }).map((_, c) => (
          <SkeletonBox key={`h-${c}`} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={`r-${r}`} className="flex gap-4 py-2">
          {Array.from({ length: cols }).map((__, c) => (
            <SkeletonBox key={`c-${c}`} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}