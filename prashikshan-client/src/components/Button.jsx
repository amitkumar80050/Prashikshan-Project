import { forwardRef } from 'react';
import { Loader2, Check } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-sm dark:bg-primary-600 dark:hover:bg-primary-500 dark:active:bg-primary-700 focus-visible:ring-primary-500',
  secondary:
    'bg-ink-100 text-ink-900 hover:bg-ink-200 active:bg-ink-300 dark:bg-ink-800 dark:text-ink-100 dark:hover:bg-ink-700 dark:active:bg-ink-600 focus-visible:ring-ink-400',
  accent:
    'bg-amber-500 text-ink-950 font-semibold hover:bg-amber-600 active:bg-amber-700 shadow-sm dark:bg-amber-400 dark:text-ink-950 dark:hover:bg-amber-500 focus-visible:ring-amber-500',
  outline:
    'border border-ink-200 bg-white text-ink-800 hover:bg-ink-50 hover:text-ink-900 hover:border-ink-300 active:bg-ink-100 dark:border-ink-700 dark:bg-ink-900/80 dark:text-ink-200 dark:hover:bg-ink-800 dark:hover:text-white dark:hover:border-ink-600 focus-visible:ring-primary-500',
  ghost:
    'text-ink-700 bg-transparent hover:bg-ink-100 hover:text-ink-900 active:bg-ink-200/80 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white focus-visible:ring-primary-500',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm dark:bg-red-600 dark:hover:bg-red-500 focus-visible:ring-red-500',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 shadow-sm dark:bg-emerald-600 dark:hover:bg-emerald-500 focus-visible:ring-emerald-500',
  link:
    'text-primary-600 hover:text-primary-800 underline-offset-4 hover:underline p-0 h-auto min-h-0 min-w-0 bg-transparent shadow-none dark:text-primary-400 dark:hover:text-primary-300 focus-visible:ring-primary-500',
  'icon-only':
    'p-2.5 rounded-xl text-ink-600 hover:text-ink-900 hover:bg-ink-100 active:bg-ink-200 dark:text-ink-400 dark:hover:text-white dark:hover:bg-ink-800 focus-visible:ring-primary-500',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg min-h-[36px] sm:min-h-0',
  md: 'px-4 py-2 text-sm rounded-card min-h-[44px] sm:min-h-[40px]',
  lg: 'px-6 py-3 text-base rounded-xl min-h-[48px]',
};

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    success = false,
    disabled = false,
    icon: IconProp,
    iconLeft: IconLeftProp,
    iconRight: IconRight,
    tooltip,
    className = '',
    children,
    type = 'button',
    'aria-label': ariaLabel,
    ...props
  },
  ref
) {
  const Icon = IconProp || IconLeftProp;
  const isIconOnly = variant === 'icon-only';
  const resolvedSize = isIconOnly ? '' : SIZES[size] || SIZES.md;
  const isDisabled = disabled || loading;

  const buttonElement = (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      aria-disabled={isDisabled}
      aria-label={ariaLabel || (typeof children === 'string' ? children : tooltip)}
      title={tooltip || (isIconOnly && ariaLabel ? ariaLabel : undefined)}
      className={`relative inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 select-none
        active:scale-[0.98]
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:active:scale-100
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-ink-900
        ${VARIANTS[variant] || VARIANTS.primary}
        ${resolvedSize}
        ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 size={16} className="animate-spin shrink-0" />
          {children && <span>{children}</span>}
        </>
      ) : success ? (
        <>
          <Check size={16} className="text-white shrink-0 animate-scale-in" />
          {children && <span>{children}</span>}
        </>
      ) : (
        <>
          {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} className="shrink-0" />}
          {children}
          {IconRight && <IconRight size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} className="shrink-0" />}
        </>
      )}
    </button>
  );

  return buttonElement;
});

export default Button;
