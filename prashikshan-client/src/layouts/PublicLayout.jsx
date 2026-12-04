import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/auth/authSlice';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import Dropdown from '../components/ui/Dropdown';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import Footer from '../components/Footer';
import {
  Sun,
  Moon,
  Laptop,
  Globe,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Check,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Explore Opportunities', href: '/opportunities' },
  { label: 'Platform Features', href: '/features' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = useSelector(selectCurrentUser);
  const { theme, preference, setPreference } = useTheme();
  const { language, setLanguage, supportedLanguages } = useLanguage();
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-primary-900 via-indigo-900 to-primary-950 px-4 py-2 text-center text-xs font-medium text-primary-100 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
          <Sparkles size={14} className="text-amber-400 animate-pulse shrink-0" />
          <span className="truncate">
            National Academia–Industry Digital Interface Platform · Connecting 50,000+ Students & 1,200+ Institutions
          </span>
          <Link
            to="/verify-certificate"
            className="hidden sm:inline-flex items-center gap-1 font-semibold text-white underline hover:text-accent-300 ml-2 shrink-0"
          >
            Verify Certificate <ArrowRight size={12} />
          </Link>
        </div>
      </div>

      {/* Main Public Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-ink-200/80 bg-white/90 backdrop-blur-md dark:border-ink-800/80 dark:bg-ink-900/90 transition-colors">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Platform Title */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 via-indigo-600 to-accent-600 font-display text-base font-bold text-white shadow-md shadow-primary-500/20">
              P
            </span>
            <div className="flex flex-col">
              <span className="font-display text-base font-extrabold tracking-tight text-ink-900 dark:text-white">
                Prashikshan
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                Academia–Industry Interface
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main public navigation" className="hidden lg:flex items-center gap-6 text-xs xl:text-sm font-semibold text-ink-600 dark:text-ink-300">
            {NAV_ITEMS.map((item) => {
              const active = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`transition-colors hover:text-primary-600 dark:hover:text-primary-400 ${
                    active ? 'font-bold text-primary-600 dark:text-primary-400' : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Header Utilities & Auth CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 3-Mode Theme Selector */}
            <Dropdown
              align="right"
              ariaLabel="Select Appearance Theme"
              trigger={
                <span className="flex items-center text-ink-600 dark:text-ink-300">
                  {theme === 'dark' ? (
                    <Moon size={18} className="text-amber-400" />
                  ) : preference === 'system' ? (
                    <Laptop size={18} className="text-primary-600 dark:text-primary-400" />
                  ) : (
                    <Sun size={18} className="text-amber-500" />
                  )}
                </span>
              }
            >
              <div className="border-b border-ink-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink-500 dark:border-ink-800 dark:text-ink-400">
                Appearance
              </div>
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => setPreference('light')}
                  className={`flex w-full items-center justify-between px-4 py-2 text-xs transition ${
                    preference === 'light'
                      ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                      : 'text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sun size={15} className="text-amber-500" />
                    <span>Light</span>
                  </div>
                  {preference === 'light' && <Check size={14} className="text-primary-600" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPreference('dark')}
                  className={`flex w-full items-center justify-between px-4 py-2 text-xs transition ${
                    preference === 'dark'
                      ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                      : 'text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Moon size={15} className="text-indigo-400" />
                    <span>Dark</span>
                  </div>
                  {preference === 'dark' && <Check size={14} className="text-primary-600" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPreference('system')}
                  className={`flex w-full items-center justify-between px-4 py-2 text-xs transition ${
                    preference === 'system'
                      ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                      : 'text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Laptop size={15} className="text-teal-500" />
                    <span>System</span>
                  </div>
                  {preference === 'system' && <Check size={14} className="text-primary-600" />}
                </button>
              </div>
            </Dropdown>

            {/* Language Selector */}
            <LanguageSwitcher align="end" />

            {/* Auth CTA or Dashboard Link */}
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-700 active:scale-95 min-h-[38px]"
              >
                Go to Dashboard <ArrowRight size={14} />
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-ink-800 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800 transition min-h-[38px] inline-flex items-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:shadow-sm hover:from-primary-700 hover:to-indigo-700 active:scale-95 min-h-[38px]"
                >
                  Get Started <ArrowRight size={13} />
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800 lg:hidden"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="border-b border-ink-200 bg-white px-4 py-5 dark:border-ink-800 dark:bg-ink-900 lg:hidden shadow-xl animate-slide-down">
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition min-h-[44px] flex items-center ${
                    location.pathname === item.href
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300 font-bold'
                      : 'text-ink-700 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800'
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="my-2 border-t border-ink-100 dark:border-ink-800 pt-3">
                <Link
                  to="/verify-certificate"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800 min-h-[44px]"
                >
                  <span>Verify Certificate</span>
                  <ShieldCheck size={16} className="text-emerald-600" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Child Public Content Canvas */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Shared Footer */}
      <Footer />
    </div>
  );
}
