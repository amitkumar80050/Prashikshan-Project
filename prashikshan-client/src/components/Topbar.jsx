import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Sparkles,
  Sun,
  Moon,
  Laptop,
  Globe,
  ChevronDown,
  Plus,
  Check,
  User,
  Settings as SettingsIcon,
  LogOut,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import Breadcrumbs from './ui/Breadcrumbs';
import Dropdown from './ui/Dropdown';
import Avatar from './ui/Avatar';
import LanguageSwitcher from './ui/LanguageSwitcher';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import GlobalSearchBar from '../features/search/GlobalSearchBar';
import MessagesDropdown from './ui/MessagesDropdown';
import CalendarDropdown from './ui/CalendarDropdown';
import useAuth from '../hooks/useAuth';
import NotificationBell from '../features/notifications/NotificationBell';
import { useUpdateMySettingsMutation } from '../features/users/usersApi';

export default function Topbar({
  user,
  onOpenMobileSidebar,
  onOpenQuickActions,
}) {
  const { theme, preference, setPreference, toggleTheme } = useTheme();
  const { signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [updateSettings] = useUpdateMySettingsMutation();

  const handleLanguageChange = (code) => {
    setLanguage(code);
    updateSettings({ language: code }).catch(() => {});
  };

  const role = user?.role || 'student';
  const profileRoute =
    role === 'student'
      ? '/student/profile'
      : role === 'mentor'
      ? '/mentor/profile'
      : role === 'company_hr'
      ? '/company/profile'
      : role === 'alumni'
      ? '/alumni/profile'
      : '/profile';

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-2 sm:gap-4 border-b border-ink-200 bg-white/90 px-3 sm:px-6 backdrop-blur-md dark:border-ink-800 dark:bg-ink-900/90 transition-colors">
      {/* Left section: Hamburger (Mobile) + Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-600 hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white lg:hidden shrink-0"
          aria-label="Open mobile navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="hidden sm:block min-w-0">
          <Breadcrumbs />
        </div>
      </div>

      {/* Center/Right section: Search & Action Utilities */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Desktop Global Search */}
        <div className="hidden md:block w-48 lg:w-72 xl:w-80">
          <GlobalSearchBar />
        </div>

        {/* Mobile Search Icon Toggle */}
        <button
          type="button"
          onClick={() => setMobileSearchOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800 md:hidden"
          aria-label="Toggle search bar"
        >
          <Search size={18} />
        </button>

        {/* AI Assistant Button */}
        <button
          type="button"
          onClick={() => navigate('/ai')}
          className="relative inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 px-3 py-1.5 text-xs font-semibold text-purple-700 shadow-xs transition-all hover:shadow-sm hover:from-purple-100 hover:to-indigo-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 dark:border-purple-800 dark:from-purple-950/60 dark:to-indigo-950/60 dark:text-purple-300 dark:hover:from-purple-900/60 dark:hover:to-indigo-900/60 min-h-[36px]"
          aria-label="Open Prashikshan AI Career Assistant"
        >
          <Sparkles size={14} className="text-purple-600 animate-pulse dark:text-purple-400 shrink-0" />
          <span className="hidden sm:inline">AI Assistant</span>
          <span className="flex h-2 w-2 rounded-full bg-purple-500" />
        </button>

        {/* Quick Actions Trigger */}
        <button
          type="button"
          onClick={onOpenQuickActions}
          className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-ink-900 text-white shadow-xs transition hover:bg-ink-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:bg-primary-600 dark:hover:bg-primary-500 shrink-0"
          title="Quick Actions Hub (Ctrl+/)"
          aria-label="Open Quick Actions Hub"
        >
          <Plus size={18} />
        </button>

        {/* Calendar Quick View (Desktop & Tablet) */}
        <div className="hidden sm:block">
          <CalendarDropdown />
        </div>

        {/* Messages Dropdown */}
        <MessagesDropdown />

        {/* Notifications Bell */}
        <NotificationBell />

        {/* Language Selector */}
        <LanguageSwitcher align="end" />

        {/* Theme Switcher: Light / Dark / System Mode Dropdown & Toggle */}
        <Dropdown
          align="right"
          ariaLabel="Theme Selector: Light, Dark, or System"
          trigger={
            <span
              className="flex items-center text-ink-600 dark:text-ink-300"
              title={`Theme: ${preference.toUpperCase()}`}
            >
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

        {/* User Profile Dropdown */}
        <Dropdown
          align="right"
          ariaLabel="User Profile Menu"
          trigger={
            <span className="flex items-center gap-1.5 rounded-full p-0.5 transition hover:ring-2 hover:ring-primary-500/20">
              <Avatar
                name={user?.name || user?.firstName}
                src={user?.avatarUrl}
                size={32}
              />
              <ChevronDown size={14} className="hidden text-ink-400 sm:block" />
            </span>
          }
        >
          <div className="border-b border-ink-100 px-4 py-3 dark:border-ink-800">
            <p className="font-semibold text-xs text-ink-900 dark:text-white truncate">
              {user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User'}
            </p>
            <p className="text-[11px] text-ink-400 truncate">{user?.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-800 dark:bg-primary-950 dark:text-primary-300">
              {role.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="py-1">
            <button
              type="button"
              onClick={() => navigate(profileRoute)}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"
            >
              <User size={14} />
              <span>{t ? t('My Profile') : 'My Profile'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"
            >
              <SettingsIcon size={14} />
              <span>{t ? t('Account Settings') : 'Account Settings'}</span>
            </button>

            {/* Mobile quick links into calendar & language so nothing is unreachable on mobile */}
            <div className="sm:hidden border-t border-ink-100 my-1 pt-1 dark:border-ink-800">
              <button
                type="button"
                onClick={() => navigate('/calendar')}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                <Calendar size={14} />
                <span>Calendar & Schedule</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/chat')}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                <MessageSquare size={14} />
                <span>Messages & Chat</span>
              </button>
            </div>
          </div>

          <div className="border-t border-ink-100 py-1 dark:border-ink-800">
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <LogOut size={14} />
              <span>{t ? t('Sign Out') : 'Sign Out'}</span>
            </button>
          </div>
        </Dropdown>
      </div>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div className="absolute inset-x-0 top-16 border-b border-ink-200 bg-white p-3 shadow-lg dark:border-ink-800 dark:bg-ink-900 md:hidden z-40 animate-slide-down">
          <GlobalSearchBar />
        </div>
      )}
    </header>
  );
}
