import { Outlet } from 'react-router-dom';
import AppShell from '../components/AppShell';

/**
 * DashboardLayout wraps all authenticated enterprise dashboard routes
 * within the AppShell UI system.
 */
export default function DashboardLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}