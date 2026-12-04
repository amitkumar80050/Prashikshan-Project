import { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useUpdateMySettingsMutation } from '../../features/users/usersApi';

export default function LanguageSwitcher({
  align = 'end',
  variant = 'icon', // 'icon' | 'select' | 'compact'
  className = '',
}) {
  const { language, setLanguage, supportedLanguages, currentLanguageConfig } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  // Best-effort profile sync
  let updateSettings;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [mutate] = useUpdateMySettingsMutation();
    updateSettings = mutate;
  } catch {
    updateSettings = null;
  }

  const handleSelectLanguage = (code) => {
    setLanguage(code);
    setOpen(false);
    if (updateSettings) {
      updateSettings({ language: code }).catch(() => {});
    }
  };

  // Close on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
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

  if (variant === 'select') {
    return (
      <select
        value={language}
        onChange={(e) => handleSelectLanguage(e.target.value)}
        aria-label="Select Platform Language"
        className={`rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs sm:text-sm text-ink-800 transition focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100 ${className}`}
      >
        {supportedLanguages.map((lang) => (
          <option key={lang.code} value={lang.code} lang={lang.code}>
            {lang.nativeName} ({lang.englishName})
          </option>
        ))}
      </select>
    );
  }

  const isAlignStart = align === 'start' || align === 'left';

  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Select Platform Language"
        title={`Language: ${currentLanguageConfig.nativeName} (${currentLanguageConfig.englishName})`}
        className="flex items-center justify-center gap-1.5 rounded-xl p-2 text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white min-h-[38px] min-w-[38px]"
      >
        <Globe size={18} className="shrink-0 text-ink-600 dark:text-ink-300" />
        {variant === 'compact' && (
          <span className="text-xs font-semibold uppercase">{language}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Language options"
          className={`absolute top-full z-50 mt-2 w-56 rounded-xl border border-ink-200 bg-white py-1.5 shadow-xl dark:border-ink-700 dark:bg-ink-900 animate-scale-in origin-top ${
            isAlignStart ? 'start-0' : 'end-0'
          }`}
        >
          <div className="border-b border-ink-100 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-ink-400 dark:border-ink-800 dark:text-ink-500">
            Select Language
          </div>

          <div className="max-h-64 overflow-y-auto py-1 scrollbar-thin">
            {supportedLanguages.map((lang) => {
              const isActive = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="menuitem"
                  lang={lang.code}
                  dir={lang.dir || 'ltr'}
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`flex w-full items-center justify-between px-4 py-2 text-start text-xs transition ${
                    isActive
                      ? 'bg-primary-50 font-bold text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                      : 'text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-ink-900 dark:text-white">
                      {lang.nativeName}
                    </span>
                    <span className="text-[10px] text-ink-400 dark:text-ink-500">
                      {lang.englishName}
                    </span>
                  </div>
                  {isActive && <Check size={14} className="shrink-0 text-primary-600 dark:text-primary-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
