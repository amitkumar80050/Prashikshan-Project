import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Megaphone,
  History,
  Settings,
  Layers,
  BarChart3,
} from 'lucide-react';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User Directory', icon: Users },
  { to: '/admin/verification', label: 'Verification Queue', icon: CheckCircle2 },
  { to: '/admin/content', label: 'Content Governance', icon: Layers },
  { to: '/admin/reports', label: 'Platform Reports', icon: BarChart3 },
  { to: '/admin/roles', label: 'Roles & RBAC', icon: ShieldCheck },
  { to: '/admin/complaints', label: 'Reports & Complaints', icon: AlertTriangle },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/audit-logs', label: 'Audit Trail', icon: History },
  { to: '/admin/settings', label: 'System Settings', icon: Settings },
];

export default function AdminNav() {
  const location = useLocation();

  return (
    <div className="mb-6 border-b border-ink-100 pb-3 dark:border-ink-800">
      <div className="flex flex-wrap items-center gap-2">
        {ADMIN_LINKS.map((link) => {
          const Icon = link.icon;
          const isActive =
            link.to === '/admin'
              ? location.pathname === '/admin'
              : location.pathname.startsWith(link.to);

          return (
            <Link
              key={link.to}
              to={link.to}
              className={`inline-flex items-center gap-2 rounded-card px-3 py-2 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-ink-900 text-white shadow-sm dark:bg-accent-600 dark:text-white'
                  : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white'
              }`}
            >
              <Icon size={14} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
