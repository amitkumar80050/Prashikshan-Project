import { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    icon: Icon,
    iconRight: IconRight,
    size = 'md',
    className = '',
    id: customId,
    disabled = false,
    required = false,
    ...props
  },
  ref
) {
  const autoId = useId();
  const inputId = customId || autoId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const sizeClasses = {
    sm: 'py-1.5 px-3 text-xs rounded-lg min-h-[36px]',
    md: 'py-2 px-3.5 text-sm rounded-card min-h-[42px]',
    lg: 'py-2.5 px-4 text-base rounded-xl min-h-[48px]',
  }[size] || 'py-2 px-3.5 text-sm rounded-card min-h-[42px]';

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-ink-700 dark:text-ink-200"
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="pointer-events-none absolute left-3 flex items-center text-ink-400 dark:text-ink-500">
            <Icon size={16} />
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full border bg-white text-ink-900 placeholder:text-ink-400 transition-all duration-150
            dark:bg-ink-900 dark:text-white dark:placeholder:text-ink-500
            ${Icon ? 'pl-9' : ''}
            ${IconRight || error ? 'pr-9' : ''}
            ${sizeClasses}
            ${
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-red-500'
                : 'border-ink-200 hover:border-ink-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:hover:border-ink-600 dark:focus:border-primary-400'
            }
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-ink-50 dark:disabled:bg-ink-950
            outline-none
            ${className}`}
          {...props}
        />

        {error ? (
          <div className="pointer-events-none absolute right-3 flex items-center text-red-500">
            <AlertCircle size={16} />
          </div>
        ) : IconRight ? (
          <div className="pointer-events-none absolute right-3 flex items-center text-ink-400 dark:text-ink-500">
            <IconRight size={16} />
          </div>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} className="flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-ink-500 dark:text-ink-400">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
