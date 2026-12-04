import { X } from 'lucide-react';

const CHIP_VARIANTS = {
  neutral:
    'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200 border-ink-200 dark:border-ink-700',
  primary:
    'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300 border-primary-200 dark:border-primary-800',
  success:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  warning:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  danger:
    'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  accent:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
};

export default function Chip({
  label,
  variant = 'neutral',
  icon: Icon,
  onRemove,
  onClick,
  size = 'md',
  className = '',
  children,
}) {
  const content = label || children;
  const isClickable = Boolean(onClick);

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  }[size] || 'px-2.5 py-1 text-xs';

  return (
    <span
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium transition-all duration-150 select-none
        ${CHIP_VARIANTS[variant] || CHIP_VARIANTS.neutral}
        ${isClickable ? 'cursor-pointer hover:shadow-xs active:scale-95' : ''}
        ${sizeClasses}
        ${className}`}
    >
      {Icon && <Icon size={12} className="shrink-0" />}
      <span>{content}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          aria-label={`Remove ${content}`}
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
}
