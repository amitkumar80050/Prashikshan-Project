import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu, Search, Sparkles, Bell, MessageSquare, Calendar,
  Globe, Moon, Sun, ChevronDown, Plus, Check,
} from 'lucide-react';
import Breadcrumbs from './ui/Breadcrumbs';
import Dropdown from './ui/Dropdown';
import Avatar from './ui/Avatar';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../i18n/translations';
import GlobalSearchBar from '../features/search/GlobalSearchBar';
import MessagesDropdown from './ui/MessagesDropdown';
import CalendarDropdown from './ui/CalendarDropdown';
import useAuth from '../hooks/useAuth';
import {
  useListNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from '../features/notifications/notificationsApi';
import { useUpdateMySettingsMutation } from '../features/users/usersApi';

export default function Topbar({ user, onOpenMobileSidebar, onQuickAction }) {
  const { theme, toggleTheme } = useTheme();
  const { signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const { data } = useListNotificationsQuery({ limit: 8 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const [updateSettings] = useUpdateMySettingsMutation();

  const notifications = data?.data || [];
  const unreadCount = data?.meta?.unreadCount || 0;

  const handleLanguageChange = (code) => {
    setLanguage(code);
    // Best-effort sync to backend; UI already switched regardless of this succeeding
    updateSettings({ language: code }).catch(() => {});
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/80 px-4 backdrop-blur dark:border-ink-800 dark:bg-ink-900/80">
      <button
        type="button"
        onClick={onOpenMobileSidebar}
        className="rounded p-2 hover:bg-ink-50 dark:hover:bg-ink-800 lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="hidden lg:block">
        <Breadcrumbs />
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <div className="hidden sm:block">
          <GlobalSearchBar />
        </div>
        <button
          type="button"
          onClick={() => setSearchOpen((o) => !o)}
          className="rounded-full p-2 hover:bg-ink-50 dark:hover:bg-ink-800 sm:hidden"
          aria-label="Search"
        >
          <Search size={18} />
        </button>

        <button
          type="button"
          className="flex items-center gap-1 rounded-full bg-accent-50 px-3 py-2 text-sm font-medium
            text-accent-700 hover:bg-accent-100 dark:bg-accent-900/30 dark:text-accent-300"
          aria-label="Open AI assistant"
        >
          <Sparkles size={16} />
          <span className="hidden md:inline">{t('AI Assistant')}</span>
        </button>

        <button
          type="button"
          onClick={onQuickAction}
          className="rounded-full bg-ink-900 p-2 text-white hover:bg-ink-700 dark:bg-white dark:text-ink-900"
          aria-label="Quick create"
        >
          <Plus size={18} />
        </button>

        <div className="hidden sm:block"><CalendarDropdown /></div>

        <MessagesDropdown />

        <Dropdown
          trigger={
            <span className="relative">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </span>
          }
        >
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800">
            <span className="text-sm font-semibold">{t('Notifications')}</span>
            {unreadCount > 0 && (
              <button onClick={() => markAllRead()} className="text-xs text-accent-600 hover:underline">
                {t('Mark all read')}
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-ink-400">{t("You're all caught up")}</div>
            )}
            {notifications.map((n) => (
              <button
                key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`block w-full border-b border-ink-50 px-4 py-3 text-left text-sm last:border-0 hover:bg-ink-50 dark:border-ink-800 dark:hover:bg-ink-800 ${
                  !n.isRead ? 'bg-accent-50/50 dark:bg-accent-900/10' : ''
                }`}
              >
                <p className="font-medium">{n.title}</p>
                {n.body && <p className="mt-0.5 text-xs text-ink-500">{n.body}</p>}
                <p className="mt-1 text-[11px] text-ink-400">{new Date(n.createdAt).toLocaleString()}</p>
              </button>
            ))}
          </div>
        </Dropdown>

        {/* Language switcher — fully functional */}
        <Dropdown trigger={<Globe size={18} />}>
          <div className="px-4 py-3 text-sm font-semibold border-b border-ink-100 dark:border-ink-800">
            Language
          </div>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleLanguageChange(lang.code)}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-ink-50 dark:hover:bg-ink-800"
            >
              <span>
                {lang.nativeLabel}
                {lang.code !== 'en' && <span className="ml-1 text-xs text-ink-400">({lang.label})</span>}
              </span>
              {language === lang.code && <Check size={14} className="text-accent-600" />}
            </button>
          ))}
        </Dropdown>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-full p-2 text-ink-500 hover:bg-ink-50 dark:hover:bg-ink-800"
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Dropdown
          align="right"
          trigger={
            <span className="flex items-center gap-1">
              <Avatar name={user?.name} src={user?.avatarUrl} size={32} />
              <ChevronDown size={14} className="hidden sm:block" />
            </span>
          }
        >
          <div className="px-4 py-3 border-b border-ink-100 dark:border-ink-800">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs capitalize text-ink-400">{user?.role?.replace('_', ' ')}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="block w-full px-4 py-2 text-left text-sm hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {t('My Profile')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="block w-full px-4 py-2 text-left text-sm hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {t('Settings')}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-ink-50 dark:hover:bg-ink-800"
          >
            {t('Sign out')}
          </button>
        </Dropdown>
      </div>

      {searchOpen && (
        <div className="absolute inset-x-0 top-16 border-b border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900 sm:hidden">
          <GlobalSearchBar />
        </div>
      )}
    </header>
  );
}

