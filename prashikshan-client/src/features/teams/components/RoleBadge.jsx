import { Crown, Compass, User, Eye } from 'lucide-react';

const ROLE_CONFIG = {
  leader: {
    label: 'Team Leader',
    icon: Crown,
    classes: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  mentor: {
    label: 'Project Mentor',
    icon: Compass,
    classes: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
  },
  member: {
    label: 'Member',
    icon: User,
    classes: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  },
  viewer: {
    label: 'Viewer',
    icon: Eye,
    classes: 'bg-ink-100 text-ink-700 border-ink-300 dark:bg-ink-800 dark:text-ink-300 dark:border-ink-700',
  },
};

export default function RoleBadge({ role = 'member', size = 'sm', showIcon = true }) {
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.member;
  const Icon = config.icon;

  const sizeClasses = size === 'xs'
    ? 'text-xs px-2 py-0.5 gap-1'
    : 'text-xs font-medium px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-xs select-none ${sizeClasses} ${config.classes}`}
      title={config.label}
    >
      {showIcon && <Icon size={size === 'xs' ? 12 : 14} className="shrink-0" />}
      <span>{config.label}</span>
    </span>
  );
}
