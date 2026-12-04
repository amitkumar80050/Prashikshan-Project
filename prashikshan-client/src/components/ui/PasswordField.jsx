import { useState, forwardRef, useId } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

const PasswordField = forwardRef(function PasswordField(
  {
    label = 'Password',
    error,
    helperText,
    id: customId,
    disabled = false,
    required = false,
    className = '',
    size = 'md',
    autoComplete = 'current-password',
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const autoId = useId();
  const inputId = customId || autoId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const sizeClasses = {
    sm: 'py-1.5 pl-3 pr-10 text-xs rounded-lg min-h-[36px]',
    md: 'py-2 pl-3.5 pr-10 text-sm rounded-card min-h-[42px]',
    lg: 'py-2.5 pl-4 pr-11 text-base rounded-xl min-h-[48px]',
  }[size] || 'py-2 pl-3.5 pr-10 text-sm rounded-card min-h-[42px]';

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
        <input
          ref={ref}
          id={inputId}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full border bg-white text-ink-900 placeholder:text-ink-400 transition-all duration-150
            dark:bg-ink-900 dark:text-white dark:placeholder:text-ink-500
            ${sizeClasses}
            ${
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                : 'border-ink-200 hover:border-ink-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:hover:border-ink-600 dark:focus:border-primary-400'
            }
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-ink-50 dark:disabled:bg-ink-950
            outline-none
            ${className}`}
          {...props}
        />

        <button
          type="button"
          tabIndex={0}
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-2.5 flex h-7 w-7 items-center justify-center rounded-md text-ink-400 hover:text-ink-800 hover:bg-ink-100 dark:text-ink-400 dark:hover:text-white dark:hover:bg-ink-800 transition"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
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

export default PasswordField;
