import { useRef } from 'react';

export default function Tabs({
  tabs = [],
  activeTab,
  onChange,
  variant = 'pills', // 'pills' | 'line'
  className = '',
}) {
  const tabListRef = useRef(null);

  const handleKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextTab = tabs[nextIndex];
      onChange?.(nextTab.id || nextTab.value);
      const buttons = tabListRef.current?.querySelectorAll('button[role="tab"]');
      buttons?.[nextIndex]?.focus();
    }
  };

  if (variant === 'line') {
    return (
      <div
        ref={tabListRef}
        role="tablist"
        aria-label="Tabs"
        className={`flex items-center gap-6 border-b border-ink-100 dark:border-ink-800 ${className}`}
      >
        {tabs.map((tab, idx) => {
          const id = tab.id || tab.value;
          const isActive = activeTab === id;
          const Icon = tab.icon;

          return (
            <button
              key={id}
              role="tab"
              type="button"
              id={`tab-${id}`}
              aria-selected={isActive}
              aria-controls={`panel-${id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange?.(id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative flex items-center gap-2 pb-3 pt-2 text-xs font-semibold transition-colors duration-150 outline-none
                ${
                  isActive
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white'
                }`}
            >
              {Icon && <Icon size={14} />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? 'bg-primary-100 text-primary-800 dark:bg-primary-950 dark:text-primary-300'
                      : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary-600 dark:bg-primary-400" />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Pills variant
  return (
    <div
      ref={tabListRef}
      role="tablist"
      aria-label="Tabs"
      className={`inline-flex items-center gap-1 rounded-xl border border-ink-100 bg-ink-50/80 p-1 dark:border-ink-800 dark:bg-ink-900/60 ${className}`}
    >
      {tabs.map((tab, idx) => {
        const id = tab.id || tab.value;
        const isActive = activeTab === id;
        const Icon = tab.icon;

        return (
          <button
            key={id}
            role="tab"
            type="button"
            id={`tab-${id}`}
            aria-selected={isActive}
            aria-controls={`panel-${id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange?.(id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 outline-none
              ${
                isActive
                  ? 'bg-white text-ink-900 shadow-xs dark:bg-ink-800 dark:text-white'
                  : 'text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white'
              }`}
          >
            {Icon && <Icon size={14} />}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                  isActive
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-300'
                    : 'bg-ink-200/70 text-ink-600 dark:bg-ink-700 dark:text-ink-300'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
