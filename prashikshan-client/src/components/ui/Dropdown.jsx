import { useEffect, useRef, useState } from 'react';

export default function Dropdown({
  trigger,
  children,
  align = 'end',
  ariaLabel,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const computedLabel =
    ariaLabel || trigger?.props?.['aria-label'] || trigger?.props?.title || 'Open dropdown menu';

  const alignClass = align === 'start' || align === 'left' ? 'start-0' : 'end-0';

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={computedLabel}
        className="flex items-center justify-center rounded-xl p-2 text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white min-h-[38px] min-w-[38px]"
      >
        {trigger}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-ink-200 bg-white
            py-1.5 shadow-xl dark:border-ink-700 dark:bg-ink-900 animate-scale-in origin-top
            ${alignClass} ${className}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}