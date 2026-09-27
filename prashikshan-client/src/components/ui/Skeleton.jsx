export function SkeletonBox({ className = '' }) {
  return <div className={`animate-pulse rounded-card bg-ink-100 dark:bg-ink-800 ${className}`} />;
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBox key={i} className={`h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
      <SkeletonBox className="mb-3 h-8 w-8 rounded-full" />
      <SkeletonBox className="mb-2 h-4 w-1/2" />
      <SkeletonBox className="h-6 w-1/3" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-3">
          {Array.from({ length: cols }).map((__, c) => (
            <SkeletonBox key={c} className="h-8 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}