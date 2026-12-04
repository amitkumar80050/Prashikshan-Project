import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MobileDrawer from './MobileDrawer';
import MainContent from './MainContent';
import Footer from './Footer';
import QuickActionsModal from './QuickActionsModal';
import useAuth from '../hooks/useAuth';
import NotificationToast from '../features/notifications/components/NotificationToast';

const SIDEBAR_COLLAPSED_KEY = 'prashikshan_sidebar_collapsed';

export default function AppShell({ children }) {
  const { user } = useAuth();
  const role = user?.role || 'student';

  // Persisted collapsible sidebar state
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);

  // Toggle and persist sidebar state
  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch (e) {
        console.warn('Failed to persist sidebar state in localStorage:', e);
      }
      return next;
    });
  };

  // Keyboard shortcut listeners (Ctrl+/ for quick actions)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      // Ctrl+/ or Cmd+/ triggers quick actions modal
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setQuickActionsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen bg-ink-50 dark:bg-ink-950 text-ink-900 dark:text-ink-100 transition-colors duration-200">
      {/* Skip to Main Content accessibility link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:rounded-card focus:bg-accent-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Desktop Collapsible Sidebar */}
      <Sidebar
        role={role}
        user={user}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Mobile Off-Canvas Drawer */}
      <MobileDrawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        role={role}
        user={user}
      />

      {/* Right Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Header Topbar */}
        <Topbar
          user={user}
          onOpenMobileSidebar={() => setMobileDrawerOpen(true)}
          onOpenQuickActions={() => setQuickActionsOpen(true)}
        />

        {/* Route Aware Main Content */}
        <MainContent>{children}</MainContent>

        {/* Responsive Footer */}
        <Footer />
      </div>

      {/* Role-Scoped Quick Actions Modal */}
      <QuickActionsModal
        open={quickActionsOpen}
        onClose={() => setQuickActionsOpen(false)}
        role={role}
      />

      {/* Global Realtime Notification Toast */}
      <NotificationToast />
    </div>
  );
}
