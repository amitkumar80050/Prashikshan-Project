// src/components/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getNavForRole } from '../config/navigation';
import { useLanguage } from '../context/LanguageContext';

export default function Sidebar({ role, collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const items = getNavForRole(role);
  const { t } = useLanguage();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-ink-100 bg-white
          transition-all duration-200 dark:border-ink-800 dark:bg-ink-900
          lg:static lg:translate-x-0
          ${collapsed ? 'lg:w-20' : 'lg:w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          w-64`}
      >
        <div className="flex h-16 items-center justify-between border-b border-ink-100 px-4 dark:border-ink-800">
          {!collapsed && <span className="font-display text-lg font-semibold">Prashikshan</span>}
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded p-1 hover:bg-ink-50 dark:hover:bg-ink-800 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded p-1 hover:bg-ink-50 dark:hover:bg-ink-800 lg:block"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-4" aria-label="Main navigation">
          <ul className="space-y-1">
            {items.map(({ label, to, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-card px-3 py-2 text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                      : 'text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800'}`
                  }
                  title={collapsed ? label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span>{t(label)}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

