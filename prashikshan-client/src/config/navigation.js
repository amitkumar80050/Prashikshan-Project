import {
  LayoutDashboard, Briefcase, GraduationCap, MessageSquare, Award, Settings,
  ClipboardList, FolderKanban, BookOpen, Sparkles, Users, Users2, School,
  Building2, UserCheck, Megaphone, ScrollText, BarChart3, Bookmark,
} from 'lucide-react';

/**
 * Single source of truth for per-role sidebar navigation. Sidebar.jsx
 * just calls getNavForRole(role) — add new items here, never inline
 * in the component.
 */
const NAV_BY_ROLE = {
  student: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/internships', label: 'Internships', icon: Briefcase },
    { to: '/internships/mine', label: 'My Applications', icon: ClipboardList },
    { to: '/jobs', label: 'Job Board', icon: Briefcase },
    { to: '/jobs/mine', label: 'My Job Applications', icon: ClipboardList },
    { to: '/projects', label: 'Live Projects', icon: FolderKanban },
    { to: '/learning', label: 'My Learning', icon: GraduationCap },
    { to: '/learning/catalog', label: 'Course Catalog', icon: BookOpen },
    { to: '/certificates', label: 'Certificates', icon: Award },
    { to: '/ai', label: 'AI Career Tools', icon: Sparkles },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
    { to: '/forums', label: 'Forums', icon: Users },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  ],

  mentor: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/mentor/mentees', label: 'Mentees', icon: GraduationCap },
    { to: '/mentor/sessions', label: 'Sessions', icon: MessageSquare },
    { to: '/mentor/projects', label: 'Project Reviews', icon: Briefcase },
    { to: '/mentor/feedback', label: 'Feedback', icon: Award },
    { to: '/projects', label: 'Live Projects', icon: FolderKanban },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
    { to: '/forums', label: 'Forums', icon: Users },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  ],

  trainer: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/trainer/courses', label: 'Courses', icon: BookOpen },
    { to: '/trainer/batches', label: 'Batches', icon: Users2 },
    { to: '/trainer/certificates', label: 'Certificates', icon: Award },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
    { to: '/forums', label: 'Forums', icon: Users },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  ],

  company_hr: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/jobs/manage', label: 'Job Postings', icon: Briefcase },
    { to: '/candidates', label: 'Candidates', icon: GraduationCap },
    { to: '/analytics/company', label: 'Recruitment Analytics', icon: BarChart3 },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  ],

  recruiter: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/jobs/manage', label: 'Job Postings', icon: Briefcase },
    { to: '/candidates', label: 'Candidates', icon: GraduationCap },
    { to: '/analytics/company', label: 'Recruitment Analytics', icon: BarChart3 },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
  ],

  placement_officer: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/analytics/placements', label: 'Placement Analytics', icon: BarChart3 },
    { to: '/analytics/internships', label: 'Internship Analytics', icon: BarChart3 },
    { to: '/candidates', label: 'Candidates', icon: GraduationCap },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
  ],

  college_admin: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/analytics/placements', label: 'Placement Analytics', icon: BarChart3 },
    { to: '/analytics/internships', label: 'Internship Analytics', icon: BarChart3 },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
  ],

  alumni: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/forums', label: 'Forums', icon: Users },
    { to: '/chat', label: 'Messages', icon: MessageSquare },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  ],

  super_admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/verification', label: 'Verification Queue', icon: UserCheck },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/analytics/admin-reports', label: 'Platform Reports', icon: BarChart3 },
    { to: '/analytics/ai-reports', label: 'AI Reports', icon: Sparkles },
  ],

  default: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
};

export function getNavForRole(role) {
  return NAV_BY_ROLE[role] || NAV_BY_ROLE.default;
}