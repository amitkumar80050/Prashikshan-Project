import { forwardRef, useId } from 'react';
import { ChevronDown, AlertCircle } from 'lucide-react';

const Select = forwardRef(function Select(
  {
    label,
    options = [],
    placeholder = 'Select an option',
    error,
    helperText,
    size = 'md',
    className = '',
    id: customId,
    disabled = false,
    required = false,
    children,
    ...props
  },
  ref
) {
  const autoId = useId();
  const selectId = customId || autoId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const sizeClasses = {
    sm: 'py-1.5 pl-3 pr-8 text-xs rounded-lg min-h-[36px]',
    md: 'py-2 pl-3.5 pr-9 text-sm rounded-card min-h-[42px]',
    lg: 'py-2.5 pl-4 pr-10 text-base rounded-xl min-h-[48px]',
  }[size] || 'py-2 pl-3.5 pr-9 text-sm rounded-card min-h-[42px]';

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-ink-700 dark:text-ink-200"
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full appearance-none border bg-white text-ink-900 transition-all duration-150
            dark:bg-ink-900 dark:text-white
            ${sizeClasses}
            ${
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                : 'border-ink-200 hover:border-ink-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:hover:border-ink-600 dark:focus:border-primary-400'
            }
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-ink-50 dark:disabled:bg-ink-950
            outline-none cursor-pointer
            ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children
            ? children
            : options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
        </select>

        <div className="pointer-events-none absolute right-3 flex items-center text-ink-400 dark:text-ink-400">
          <ChevronDown size={16} />
        </div>
      </div>

      {error ? (
        <p id={errorId} className="flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          <AlertCircle size={13} className="shrink-0" />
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

export default Select;
