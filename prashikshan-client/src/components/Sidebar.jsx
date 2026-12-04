import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getNavForRole } from '../config/navigation';
import { useLanguage } from '../context/LanguageContext';
import Avatar from './ui/Avatar';

export default function Sidebar({
  role = 'student',
  user,
  collapsed = false,
  onToggleCollapse,
}) {
  const items = getNavForRole(role);
  const { t } = useLanguage();

  return (
    <aside
      className={`hidden lg:flex flex-col border-e border-ink-200 bg-white transition-[width] duration-200 ease-in-out dark:border-ink-800 dark:bg-ink-900 shrink-0 ${
        collapsed ? 'w-[76px]' : 'w-[264px]'
      }`}
      aria-label="Desktop Sidebar Navigation"
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-ink-100 px-4 dark:border-ink-800">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 text-white font-display font-bold text-sm shadow-sm shadow-primary-500/20">
              P
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <span className="font-display text-base font-bold tracking-tight text-ink-900 dark:text-white truncate block">
                Prashikshan
              </span>
              <p className="text-[10px] uppercase tracking-wider text-primary-600 dark:text-primary-400 font-semibold truncate">
                {role.replace(/_/g, ' ')}
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 text-white font-display font-bold text-sm shadow-sm">
            P
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          className={`flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-white ${
            collapsed ? 'mx-auto mt-2' : ''
          }`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight size={16} className="rtl-mirror" />
          ) : (
            <ChevronLeft size={16} className="rtl-mirror" />
          )}
        </button>
      </div>

      {/* Nav List (scrolls independently) */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 scrollbar-thin" aria-label="Main navigation">
        <ul className="space-y-1">
          {items.map((item) => {
            const { label, labelKey, to, icon: Icon, badge } = item;
            const displayName = labelKey ? t(labelKey, label) : t(label);

            return (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all duration-150 select-none
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300 before:absolute before:start-0 before:top-2 before:bottom-2 before:w-1 before:rounded-e before:bg-primary-600 dark:before:bg-primary-400'
                        : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800/80 dark:hover:text-white'
                    } ${collapsed ? 'justify-center px-2' : ''}`
                  }
                  title={collapsed ? displayName : undefined}
                >
                  <Icon size={18} className="shrink-0 transition-transform group-hover:scale-105" />

                  {!collapsed && (
                    <span className="truncate flex-1">{displayName}</span>
                  )}

                  {!collapsed && badge && (
                    <span className="rounded-full bg-primary-100 px-1.5 py-0.2 text-[10px] font-bold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
                      {badge}
                    </span>
                  )}

                  {/* Collapsed Hover Tooltip */}
                  {collapsed && (
                    <div className="pointer-events-none absolute start-full ms-3 hidden rounded-lg border border-ink-700 bg-ink-900 px-2.5 py-1 text-xs font-medium text-white shadow-xl group-hover:block z-50 whitespace-nowrap dark:bg-ink-800">
                      {displayName}
                    </div>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Pinned Footer User Chip */}
      <div className="border-t border-ink-100 p-3 dark:border-ink-800 bg-white dark:bg-ink-900">
        {!collapsed ? (
          <div className="flex items-center gap-3 rounded-xl p-2 bg-ink-50/70 border border-ink-100 dark:border-ink-800 dark:bg-ink-800/50">
            <Avatar name={user?.name || user?.firstName} src={user?.avatarUrl} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">
                {user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Active User'}
              </p>
              <p className="truncate text-[10px] text-ink-400 capitalize">
                {role.replace(/_/g, ' ')}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <Avatar name={user?.name || user?.firstName} src={user?.avatarUrl} size={32} />
          </div>
        )}
      </div>
    </aside>
  );
}
