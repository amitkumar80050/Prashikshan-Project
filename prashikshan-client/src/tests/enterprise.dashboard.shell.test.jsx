import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import QuickActionsModal from '../components/QuickActionsModal';
import MainContent from '../components/MainContent';
import KanbanBoardShell from '../components/widgets/KanbanBoardShell';
import CalendarWidgetShell from '../components/widgets/CalendarWidgetShell';
import AnalyticsWidgetShell from '../components/widgets/AnalyticsWidgetShell';
import Toast from '../components/ui/Toast';
import { getNavForRole } from '../config/navigation';
import { ThemeProvider } from '../context/ThemeContext';
import { LanguageProvider } from '../context/LanguageContext';

// Mock Redux hooks and RTK queries used by header child dropdowns
vi.mock('../features/users/usersApi', () => ({
  useUpdateMySettingsMutation: () => [vi.fn().mockReturnValue({ unwrap: vi.fn() })],
}));

vi.mock('../features/search/searchApi', () => ({
  useLazyGetSuggestionsQuery: () => [vi.fn(), { data: { data: { suggestions: [] } }, isFetching: false }],
  useGetRecentSearchesQuery: () => ({ data: { data: [] } }),
  useClearRecentSearchesMutation: () => [vi.fn()],
}));

vi.mock('../features/notifications/notificationsApi', () => ({
  useGetUnreadCountQuery: () => ({ data: { count: 3 } }),
  useListNotificationsQuery: () => ({ data: { data: [] } }),
  useMarkAllAsReadMutation: () => [vi.fn()],
  useMarkAsReadMutation: () => [vi.fn()],
}));

vi.mock('../features/chat/chatApi', () => ({
  useGetChatsQuery: () => ({ data: [] }),
  useListMyChatsForTopbarQuery: () => ({ data: [] }),
}));

vi.mock('../features/meetings/meetingsApi', () => ({
  useGetUpcomingMeetingsQuery: () => ({ data: [] }),
  useListMeetingsQuery: () => ({ data: [] }),
}));

vi.mock('../hooks/useAuth', () => ({
  default: () => ({
    user: {
      id: 'usr-1',
      name: 'Aditi Sharma',
      email: 'aditi@prashikshan.test',
      role: 'student',
    },
    signOut: vi.fn(),
  }),
}));

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../app/api/baseApi';
import authReducer from '../features/auth/authSlice';

function renderWithProviders(ui) {
  const store = configureStore({
    reducer: { auth: authReducer, [baseApi.reducerPath]: baseApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });

  return render(
    <Provider store={store}>
      <ThemeProvider>
        <LanguageProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    </Provider>
  );
}

describe('Module 38: Enterprise Dashboard Shell & UI System', () => {
  describe('1. Role Navigation Coverage', () => {
    const ALL_ROLES = [
      'student',
      'mentor',
      'trainer',
      'company_hr',
      'recruiter',
      'placement_officer',
      'college_admin',
      'alumni',
      'super_admin',
    ];

    it.each(ALL_ROLES)('correctly resolves distinct navigation array for role: %s', (role) => {
      const navItems = getNavForRole(role);
      expect(Array.isArray(navItems)).toBe(true);
      expect(navItems.length).toBeGreaterThan(0);
      navItems.forEach((item) => {
        expect(item).toHaveProperty('to');
        expect(item).toHaveProperty('label');
        expect(item).toHaveProperty('icon');
      });
    });

    it('renders super_admin specific governance routes (Users, Verification, Roles, Audit)', () => {
      const adminNav = getNavForRole('super_admin');
      const paths = adminNav.map((n) => n.to);
      expect(paths).toContain('/admin');
      expect(paths).toContain('/admin/users');
      expect(paths).toContain('/admin/verification');
      expect(paths).toContain('/admin/roles');
      expect(paths).toContain('/admin/complaints');
      expect(paths).toContain('/admin/audit-logs');
      expect(paths).toContain('/admin/settings');
    });
  });

  describe('2. Collapsible Sidebar Behavior', () => {
    it('renders expanded sidebar with full brand name and navigation labels', () => {
      renderWithProviders(
        <Sidebar
          role="student"
          user={{ name: 'Test Student', role: 'student' }}
          collapsed={false}
          onToggleCollapse={vi.fn()}
        />
      );

      expect(screen.getByText('Prashikshan')).toBeInTheDocument();
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Internships')).toBeInTheDocument();
    });

    it('triggers onToggleCollapse when collapse button is clicked', () => {
      const onToggle = vi.fn();
      renderWithProviders(
        <Sidebar
          role="student"
          user={{ name: 'Test Student', role: 'student' }}
          collapsed={false}
          onToggleCollapse={onToggle}
        />
      );

      const collapseBtn = screen.getByLabelText('Collapse sidebar');
      fireEvent.click(collapseBtn);
      expect(onToggle).toHaveBeenCalledTimes(1);
    });
  });

  describe('3. Topbar & Header Utilities', () => {
    it('renders AI assistant button, quick actions trigger, and theme toggle', () => {
      const onOpenQuickActions = vi.fn();
      renderWithProviders(
        <Topbar
          user={{ name: 'Aditi Sharma', role: 'student' }}
          onOpenMobileSidebar={vi.fn()}
          onOpenQuickActions={onOpenQuickActions}
        />
      );

      expect(screen.getByLabelText(/Open Prashikshan AI Career Assistant/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Select Platform Language/i)).toBeInTheDocument();

      const quickBtn = screen.getByTitle(/Quick Actions Hub/i);
      fireEvent.click(quickBtn);
      expect(onOpenQuickActions).toHaveBeenCalledTimes(1);
    });
  });

  describe('4. Dynamic Breadcrumbs', () => {
    it('renders home link and formatted route segments', () => {
      render(
        <MemoryRouter initialEntries={['/admin/audit-logs']}>
          <Breadcrumbs />
        </MemoryRouter>
      );

      expect(screen.getByLabelText('Breadcrumb')).toBeInTheDocument();
      expect(screen.getByText('Admin Console')).toBeInTheDocument();
      expect(screen.getByText('Audit Trail')).toBeInTheDocument();
    });
  });

  describe('5. Quick Actions Modal Shell', () => {
    it('renders role-appropriate shortcut cards for super_admin', () => {
      renderWithProviders(
        <QuickActionsModal
          open={true}
          onClose={vi.fn()}
          role="super_admin"
        />
      );

      expect(screen.getByText('Quick Actions Hub')).toBeInTheDocument();
      expect(screen.getByText('Verification Queue')).toBeInTheDocument();
      expect(screen.getByText('Roles & RBAC Matrix')).toBeInTheDocument();
      expect(screen.getByText('Inspect Audit Logs')).toBeInTheDocument();
    });
  });

  describe('6. Reusable Shell Widgets', () => {
    it('renders KanbanBoardShell with columns and badges', () => {
      render(
        <KanbanBoardShell
          columns={[
            { id: 'todo', title: 'To Do', items: [{ id: '1', title: 'Resume Review' }] },
            { id: 'in_progress', title: 'In Progress', items: [] },
          ]}
        />
      );

      expect(screen.getByText('To Do')).toBeInTheDocument();
      expect(screen.getByText('Resume Review')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('No cards in this column')).toBeInTheDocument();
    });

    it('renders CalendarWidgetShell date grid', () => {
      render(
        <CalendarWidgetShell title="Event Calendar">
          <p>Upcoming workshop</p>
        </CalendarWidgetShell>
      );

      expect(screen.getByText('Upcoming workshop')).toBeInTheDocument();
      expect(screen.getByText('Su')).toBeInTheDocument();
      expect(screen.getByText('Mo')).toBeInTheDocument();
    });

    it('renders AnalyticsWidgetShell with title, metric, and children slot', () => {
      render(
        <AnalyticsWidgetShell
          title="Placement Conversion"
          metric="84.2%"
          change={{ value: '+12.5%', isPositive: true }}
        >
          <div>Chart Canvas Mock</div>
        </AnalyticsWidgetShell>
      );

      expect(screen.getByText('Placement Conversion')).toBeInTheDocument();
      expect(screen.getByText('84.2%')).toBeInTheDocument();
      expect(screen.getByText('+12.5%')).toBeInTheDocument();
      expect(screen.getByText('Chart Canvas Mock')).toBeInTheDocument();
    });

    it('renders Toast notification with accessible ARIA live attributes', () => {
      render(
        <Toast
          type="success"
          title="Profile Updated"
          message="Your changes were saved."
        />
      );

      const toast = screen.getByRole('status');
      expect(toast).toHaveAttribute('aria-live', 'polite');
      expect(screen.getByText('Profile Updated')).toBeInTheDocument();
      expect(screen.getByText('Your changes were saved.')).toBeInTheDocument();
    });
  });

  describe('7. MainContent Error Boundary', () => {
    it('catches component exceptions and displays recovery screen without shell crash', () => {
      const ProblematicComponent = () => {
        throw new Error('Test boundary crash');
      };

      // Suppress React boundary console.error during expected throw
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <MainContent>
          <ProblematicComponent />
        </MainContent>
      );

      expect(screen.getByText(/Component Rendering Encountered an Issue/i)).toBeInTheDocument();
      expect(screen.getByText('Reload Module')).toBeInTheDocument();

      spy.mockRestore();
    });
  });

  describe('8. Responsive Enterprise Footer', () => {
    it('renders live system operational status beacon and copyright', () => {
      render(<Footer />);

      expect(screen.getByText(/All Systems Operational/i)).toBeInTheDocument();
      expect(screen.getByText('About Prashikshan')).toBeInTheDocument();
      expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
      expect(screen.getByText(/Terms of Service/i)).toBeInTheDocument();
    });
  });
});
