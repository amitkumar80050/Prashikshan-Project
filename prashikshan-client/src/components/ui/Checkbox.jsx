import { forwardRef, useId } from 'react';
import { Check } from 'lucide-react';

const Checkbox = forwardRef(function Checkbox(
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
  const checkboxId = customId || autoId;

  return (
    <label
      htmlFor={checkboxId}
      className={`group relative flex items-start gap-2.5 cursor-pointer select-none ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center pt-0.5">
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="peer sr-only"
          {...props}
        />
        <div
          className={`flex h-4.5 w-4.5 items-center justify-center rounded border transition-all duration-150
            border-ink-300 bg-white dark:border-ink-600 dark:bg-ink-900
            peer-checked:border-primary-600 peer-checked:bg-primary-600 dark:peer-checked:border-primary-500 dark:peer-checked:bg-primary-500
            peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-ink-900
            group-hover:border-primary-400`}
        >
          {checked && <Check size={12} className="text-white stroke-[3]" />}
        </div>
      </div>

      {(label || description) && (
        <div className="flex flex-col text-xs">
          {label && (
            <span className="font-medium text-ink-800 dark:text-ink-200">
              {label}
            </span>
          )}
          {description && (
            <span className="text-ink-400 dark:text-ink-400">{description}</span>
          )}
        </div>
      )}
    </label>
  );
});

export default Checkbox;
