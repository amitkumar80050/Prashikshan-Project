import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Briefcase,
  GraduationCap,
  Sparkles,
  Trophy,
  Users,
  Calendar,
  Building2,
  UserCheck,
  ShieldCheck,
  Megaphone,
  History,
  Settings,
  PlusCircle,
  FolderKanban,
  FileText,
  ArrowRight,
} from 'lucide-react';
import Modal from './Modal';

const QUICK_ACTIONS_BY_ROLE = {
  student: [
    { label: 'Resume Builder', to: '/resume', icon: FileText, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/80 dark:text-teal-300' },
    { label: 'Browse Internships', to: '/internships', icon: Briefcase, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 dark:text-indigo-300' },
    { label: 'Explore Course Catalog', to: '/learning/catalog', icon: GraduationCap, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80 dark:text-emerald-300' },
    { label: 'Find a Mentor', to: '/mentors', icon: UserCheck, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Join Hackathon', to: '/hackathons', icon: Trophy, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/80 dark:text-amber-300' },
    { label: 'AI Career Coach & Resume', to: '/ai', icon: Sparkles, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/80 dark:text-purple-300' },
    { label: 'Ask in Discussion Forum', to: '/forums/create', icon: Users, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/80 dark:text-rose-300' },
  ],
  super_admin: [
    { label: 'Verification Queue', to: '/admin/verification', icon: UserCheck, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/80 dark:text-amber-300' },
    { label: 'User Directory', to: '/admin/users', icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Roles & RBAC Matrix', to: '/admin/roles', icon: ShieldCheck, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 dark:text-indigo-300' },
    { label: 'Post Announcement', to: '/admin/announcements', icon: Megaphone, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/80 dark:text-purple-300' },
    { label: 'Inspect Audit Logs', to: '/admin/audit-logs', icon: History, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/80 dark:text-teal-300' },
    { label: 'System Configuration', to: '/admin/settings', icon: Settings, color: 'text-zinc-600 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300' },
  ],
  company_hr: [
    { label: 'Post New Internship', to: '/company/internships/new', icon: PlusCircle, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80 dark:text-emerald-300' },
    { label: 'Manage Job Postings', to: '/jobs/manage', icon: Briefcase, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 dark:text-indigo-300' },
    { label: 'Search Candidates', to: '/candidates', icon: GraduationCap, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Schedule Interview', to: '/calendar', icon: Calendar, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/80 dark:text-purple-300' },
    { label: 'Recruitment Analytics', to: '/analytics/company', icon: FileText, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/80 dark:text-amber-300' },
  ],
  college_admin: [
    { label: 'Student Directory', to: '/college/students', icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Placement Drives', to: '/placement/drives', icon: Briefcase, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80 dark:text-emerald-300' },
    { label: 'Department Overview', to: '/college/departments', icon: Building2, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 dark:text-indigo-300' },
    { label: 'Training Batches', to: '/college/training', icon: GraduationCap, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/80 dark:text-purple-300' },
  ],
  mentor: [
    { label: 'Active Mentees', to: '/mentor/mentees', icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Project Reviews', to: '/mentor/projects', icon: FolderKanban, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 dark:text-indigo-300' },
    { label: 'Mentoring Sessions', to: '/mentor/sessions', icon: Calendar, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/80 dark:text-purple-300' },
  ],
  trainer: [
    { label: 'Manage Courses', to: '/trainer/courses', icon: GraduationCap, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80 dark:text-emerald-300' },
    { label: 'Batch Schedules', to: '/trainer/batches', icon: Users, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 dark:text-indigo-300' },
    { label: 'Student Assessments', to: '/trainer/assessments', icon: FileText, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/80 dark:text-amber-300' },
  ],
  alumni: [
    { label: 'Post Job Referral', to: '/alumni/referrals', icon: Briefcase, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/80 dark:text-emerald-300' },
    { label: 'Alumni Directory', to: '/alumni', icon: GraduationCap, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Publish Success Story', to: '/alumni/stories', icon: Trophy, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/80 dark:text-amber-300' },
  ],
  default: [
    { label: 'Explore Events', to: '/events', icon: Calendar, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/80 dark:text-blue-300' },
    { label: 'Hackathons', to: '/hackathons', icon: Trophy, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/80 dark:text-amber-300' },
    { label: 'Notifications', to: '/notifications', icon: Megaphone, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/80 dark:text-purple-300' },
  ],
};

export default function QuickActionsModal({ open, onClose, role = 'student' }) {
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  const actions = QUICK_ACTIONS_BY_ROLE[role] || QUICK_ACTIONS_BY_ROLE.default;

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(filter.toLowerCase())
  );

  const handleSelect = (to) => {
    onClose();
    navigate(to);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quick Actions Hub"
      subtitle={`Fast navigation and workflow shortcuts for ${role.replace(/_/g, ' ')}`}
      size="md"
    >
      <div className="space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Type action name..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full rounded-xl border border-ink-200 bg-white py-2 pl-9 pr-3 text-xs text-ink-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            autoFocus
          />
        </div>

        {/* Action buttons grid */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filtered.map((action, idx) => {
            const Icon = action.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelect(action.to)}
                className="group flex items-center justify-between rounded-xl border border-ink-200 bg-white p-3 text-left transition-all duration-150 hover:border-primary-400 hover:bg-primary-50/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-ink-800 dark:bg-ink-800/80 dark:hover:border-primary-600 dark:hover:bg-primary-950/30 min-h-[44px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${action.color}`}>
                    <Icon size={16} />
                  </div>
                  <span className="font-semibold text-xs text-ink-900 dark:text-white truncate">
                    {action.label}
                  </span>
                </div>
                <ArrowRight size={14} className="text-ink-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
              </button>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p className="py-8 text-center text-xs text-ink-400">
            No matching actions found.
          </p>
        )}
      </div>
    </Modal>
  );
}
