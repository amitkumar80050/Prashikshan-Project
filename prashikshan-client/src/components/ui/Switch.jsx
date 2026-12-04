import { forwardRef, useId } from 'react';

const Switch = forwardRef(function Switch(
  {
    label,
    description,
    checked = false,
    onChange,
    id: customId,
    disabled = false,
    className = '',
    ...props
  },
  ref
) {
  const autoId = useId();
  const switchId = customId || autoId;

  return (
    <label
      htmlFor={switchId}
      className={`group flex items-center justify-between gap-3 cursor-pointer select-none ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      {(label || description) && (
        <div className="flex flex-col text-xs">
          {label && (
            <span className="font-semibold text-ink-800 dark:text-ink-200">
              {label}
            </span>
          )}
          {description && (
            <span className="text-ink-400 dark:text-ink-400">{description}</span>
          )}
        </div>
      )}

      <div className="relative inline-flex items-center">
        <input
          ref={ref}
          id={switchId}
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked, e)}
          className="peer sr-only"
          {...props}
        />
        <div
          className={`h-6 w-11 rounded-full transition-colors duration-200 ease-in-out
            bg-ink-200 dark:bg-ink-700
            peer-checked:bg-primary-600 dark:peer-checked:bg-primary-500
            peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-ink-900`}
        />
        <div
          className={`absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out
            peer-checked:translate-x-5`}
        />
      </div>
    </label>
  );
});

export default Switch;
