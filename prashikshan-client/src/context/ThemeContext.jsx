import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'prashikshan-theme';
const ThemeContext = createContext(null);

const getSystemTheme = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';

const readPreference = () => {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return ['light', 'dark', 'system'].includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
};

export function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(readPreference);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  // Follow OS theme changes live when preference is "system"
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemTheme(e.matches ? 'dark' : 'light');

    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    } else if (mq.addListener) {
      mq.addListener(onChange);
      return () => mq.removeListener(onChange);
    }
  }, []);

  const theme = preference === 'system' ? systemTheme : preference;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.add('theme-transition');
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', preference);
    root.style.colorScheme = theme;

    const timer = setTimeout(() => root.classList.remove('theme-transition'), 250);
    return () => clearTimeout(timer);
  }, [theme, preference]);

  const setPreference = useCallback((value) => {
    if (!['light', 'dark', 'system'].includes(value)) return;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      console.warn('Failed to persist theme preference:', e);
    }
    setPreferenceState(value);
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferenceState((prev) => {
      // Cycle: system -> dark -> light -> system (or if currently dark, go light; if light, go dark)
      const next = prev === 'dark' ? 'light' : prev === 'light' ? 'system' : 'dark';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      preference,
      setPreference,
      toggleTheme,
      isDark: theme === 'dark',
      isSystem: preference === 'system',
    }),
    [theme, preference, setPreference, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
