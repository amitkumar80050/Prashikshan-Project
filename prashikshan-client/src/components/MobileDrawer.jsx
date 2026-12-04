import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { getNavForRole } from '../config/navigation';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './ui/LanguageSwitcher';
import Avatar from './ui/Avatar';

export default function MobileDrawer({ open, onClose, role = 'student', user }) {
  const items = getNavForRole(role);
  const { t } = useLanguage();
  const drawerRef = useRef(null);

  // Close on Escape key press & trap focus
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Navigation Menu"
      className="fixed inset-0 z-50 lg:hidden animate-fade-in"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        ref={drawerRef}
        className="fixed inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col border-e border-ink-200 bg-white shadow-2xl transition-transform duration-250 ease-out dark:border-ink-800 dark:bg-ink-900 animate-slide-up"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-ink-100 px-4 dark:border-ink-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 text-white font-display font-bold text-sm shadow-sm">
              P
            </div>
            <div>
              <span className="font-display text-base font-bold text-ink-900 dark:text-white">
                Prashikshan
              </span>
              <p className="text-[10px] uppercase tracking-wider text-primary-600 dark:text-primary-400 font-semibold">
                {role.replace(/_/g, ' ')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:hover:bg-ink-800 dark:hover:text-white"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Card */}
        {user && (
          <div className="flex items-center gap-3 border-b border-ink-100 bg-ink-50/70 p-4 dark:border-ink-800 dark:bg-ink-800/40">
            <Avatar name={user?.name || user?.firstName} src={user?.avatarUrl} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-xs text-ink-900 dark:text-white">
                {user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User'}
              </p>
              <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">{user.email}</p>
            </div>
          </div>
        )}

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto p-3 scrollbar-thin" aria-label="Mobile navigation">
          <ul className="space-y-1">
            {items.map((item) => {
              const { label, labelKey, to, icon: Icon } = item;
              const displayName = labelKey ? t(labelKey, label) : t(label);

              return (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-semibold transition-all min-h-[44px] ${
                        isActive
                          ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300 font-bold'
                          : 'text-ink-700 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white'
                      }`
                    }
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="truncate">{displayName}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile Language Switcher */}
        <div className="border-t border-ink-100 p-3 dark:border-ink-800 flex items-center justify-between">
          <span className="text-xs text-ink-500 dark:text-ink-400 font-medium">Language</span>
          <LanguageSwitcher variant="select" />
        </div>

        {/* Footer info */}
        <div className="border-t border-ink-100 p-3 text-center text-[10px] text-ink-400 dark:border-ink-800">
          Prashikshan Platform · National Interface
        </div>
      </aside>
    </div>
  );
}
