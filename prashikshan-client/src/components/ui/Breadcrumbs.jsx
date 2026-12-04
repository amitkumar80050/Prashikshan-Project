import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const PATH_LABELS = {
  admin: 'Admin Console',
  users: 'User Directory',
  verification: 'Verification Queue',
  roles: 'Roles & RBAC',
  complaints: 'Reports & Complaints',
  reports: 'Reports & Analytics',
  'audit-logs': 'Audit Trail',
  settings: 'System Settings',
  announcements: 'Announcements',
  internships: 'Internships',
  jobs: 'Jobs',
  learning: 'My Learning',
  catalog: 'Course Catalog',
  certificates: 'Certificates',
  projects: 'Live Projects',
  teams: 'Collaboration Teams',
  hackathons: 'Hackathons',
  events: 'Events & Webinars',
  alumni: 'Alumni Network',
  forums: 'Discussions',
  gamification: 'Rewards & XP',
  bookmarks: 'Bookmarks',
  analytics: 'Analytics Hub',
  ai: 'AI Assistant',
  chat: 'Messages',
  notifications: 'Notifications',
  student: 'Student',
  mentor: 'Mentor',
  trainer: 'Trainer',
  company: 'Company',
  college: 'College',
  placement: 'Placements',
  dashboard: 'Dashboard',
  resume: 'Resume Builder',
  opportunities: 'Explore Opportunities',
};

function formatSegment(segment) {
  if (PATH_LABELS[segment]) return PATH_LABELS[segment];
  // If it's a mongo id or hash, display 'Details'
  if (/^[0-9a-fA-F]{24}$/.test(segment)) return 'Details';
  return segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center text-xs text-ink-500 dark:text-ink-400"
    >
      <ol className="flex items-center flex-wrap gap-1">
        <li className="flex items-center">
          <Link
            to="/dashboard"
            className="flex items-center gap-1 rounded p-1 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-white"
            aria-label="Home"
          >
            <Home size={14} />
            <span className="sr-only">Home</span>
          </Link>
        </li>

        {segments.map((seg, i) => {
          const path = '/' + segments.slice(0, i + 1).join('/');
          const isLast = i === segments.length - 1;
          const label = formatSegment(seg);

          return (
            <li key={path} className="flex items-center min-w-0">
              <ChevronRight size={12} className="mx-1 text-ink-300 dark:text-ink-600 shrink-0" />
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-bold text-ink-900 dark:text-white truncate max-w-[140px] sm:max-w-xs"
                >
                  {label}
                </span>
              ) : (
                <Link
                  to={path}
                  className="rounded px-1 py-0.5 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-white truncate max-w-[100px] sm:max-w-[160px]"
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}