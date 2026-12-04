export default function UnreadBadge({ count = 0, max = 99, size = 'md', className = '' }) {
  if (!count || count <= 0) return null;

  const displayCount = count > max ? `${max}+` : count;

  const sizeClasses = {
    xs: 'h-3.5 min-w-3.5 text-[9px] px-1',
    sm: 'h-4 min-w-4 text-[10px] px-1',
    md: 'h-5 min-w-5 text-xs px-1.5',
    lg: 'h-6 min-w-6 text-xs px-2 font-bold',
  }[size] || 'h-4 min-w-4 text-[10px] px-1';

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full bg-rose-600 font-semibold text-white shadow-xs animate-pulse ${sizeClasses} ${className}`}
      title={`${count} unread notifications`}
    >
      {displayCount}
    </span>
  );
}
