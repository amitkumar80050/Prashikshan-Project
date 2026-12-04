export default function PresenceBadge({ isOnline = false, size = 'md', showText = false }) {
  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3',
  }[size] || 'h-2.5 w-2.5';

  return (
    <span className="inline-flex items-center gap-1.5" title={isOnline ? 'Online' : 'Offline'}>
      <span className="relative flex">
        {isOnline && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75`}
          />
        )}
        <span
          className={`relative inline-flex rounded-full ${sizeClasses} ${
            isOnline ? 'bg-emerald-500 ring-2 ring-white' : 'bg-ink-300'
          }`}
        />
      </span>
      {showText && (
        <span className={`text-[11px] font-medium ${isOnline ? 'text-emerald-700' : 'text-ink-400'}`}>
          {isOnline ? 'Active now' : 'Offline'}
        </span>
      )}
    </span>
  );
}
