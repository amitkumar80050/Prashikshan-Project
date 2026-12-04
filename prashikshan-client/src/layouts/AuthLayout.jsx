import { Outlet, Link } from 'react-router-dom';
import { Sun, Moon, Laptop, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';

export default function AuthLayout() {
  const { theme, preference, setPreference } = useTheme();

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-ink-50/60 text-ink-900 transition-colors dark:bg-ink-950 dark:text-ink-100 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Header Bar: Back to Home, Language Selector & Theme Selector */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-ink-600 transition hover:text-primary-600 dark:text-ink-400 dark:hover:text-primary-300"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Platform Language Selector */}
          <LanguageSwitcher align="end" />

          {/* 3-Mode Theme Switcher */}
          <div className="flex items-center gap-1 rounded-full border border-ink-200 bg-white/80 p-1 shadow-xs dark:border-ink-800 dark:bg-ink-900/80">
          <button
            type="button"
            onClick={() => setPreference('light')}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition ${
              preference === 'light'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white'
            }`}
            title="Light Theme"
            aria-label="Switch to light theme"
          >
            <Sun size={13} />
          </button>
          <button
            type="button"
            onClick={() => setPreference('dark')}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition ${
              preference === 'dark'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white'
            }`}
            title="Dark Theme"
            aria-label="Switch to dark theme"
          >
            <Moon size={13} />
          </button>
          <button
            type="button"
            onClick={() => setPreference('system')}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition ${
              preference === 'system'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white'
            }`}
            title="System Theme"
            aria-label="Switch to system theme"
          >
            <Laptop size={13} />
          </button>
        </div>
      </div>
    </header>

      {/* Main Centered Card */}
      <main className="my-auto flex flex-col items-center justify-center py-8">
        <div className="w-full max-w-md">
          {/* Brand Emblem */}
          <div className="mb-6 text-center">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 via-indigo-600 to-accent-600 font-display text-lg font-bold text-white shadow-md shadow-primary-500/25">
                P
              </span>
              <span className="font-display text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white">
                Prashikshan
              </span>
            </Link>
            <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
              National Academia–Industry Interface Platform
            </p>
          </div>

          {/* Form Surface */}
          <div className="rounded-2xl border border-ink-200 bg-white p-6 sm:p-8 shadow-xl dark:border-ink-800 dark:bg-ink-900">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Bottom Footer Note */}
      <footer className="text-center text-[11px] text-ink-400 dark:text-ink-500">
        <p className="flex items-center justify-center gap-1.5">
          <ShieldCheck size={13} className="text-emerald-500" />
          <span>Government of India · Ministry of Education & Skill Development</span>
        </p>
      </footer>
    </div>
  );
}
