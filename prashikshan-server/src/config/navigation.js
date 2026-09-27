import {
  LayoutDashboard, GraduationCap, Building2, Briefcase, Users, UserCog,
  BookOpen, Award, FolderKanban, Calendar, MessageSquare, BarChart3,
  Settings, ShieldCheck, FileText, ClipboardList, Handshake, UserCheck,
} from 'lucide-react';

/**
 * Single source of truth for sidebar navigation per role.
 * Sidebar.jsx reads NAV_CONFIG[user.role] and renders it — no role
 * conditionals scattered through the component itself.
 */
export const NAV_CONFIG = {
  student: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', path: '/student/profile', icon: UserCheck },
    { label: 'Internships', path: '/student/internships', icon: Briefcase },
    { label: 'Applications', path: '/student/applications', icon: ClipboardList },
    { label: 'Courses', path: '/student/courses', icon: BookOpen },
    { label: 'Certificates', path: '/student/certificates', icon: Award },
    { label: 'Projects', path: '/student/projects', icon: FolderKanban },
    { label: 'Mentorship', path: '/student/mentorship', icon: Handshake },
  ],
  college_admin: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Departments', path: '/college/departments', icon: Building2 },
    { label: 'Students', path: '/college/students', icon: GraduationCap },
    { label: 'Faculty', path: '/college/faculty', icon: Users },
    { label: 'Placement Cell', path: '/college/placement', icon: Briefcase },
    { label: 'Reports', path: '/college/reports', icon: BarChart3 },
  ],
  placement_officer: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Drives', path: '/placement/drives', icon: Briefcase },
    { label: 'Applications', path: '/placement/applications', icon: ClipboardList },
    { label: 'Companies', path: '/placement/companies', icon: Building2 },
    { label: 'Reports', path: '/placement/reports', icon: BarChart3 },
  ],
  company_hr: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Postings', path: '/company/postings', icon: Briefcase },
    { label: 'Candidates', path: '/company/candidates', icon: Users },
    { label: 'Recruiters', path: '/company/recruiters', icon: UserCog },
    { label: 'Interviews', path: '/company/interviews', icon: Calendar },
  ],
  recruiter: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Assigned Drives', path: '/recruiter/drives', icon: Briefcase },
    { label: 'Candidates', path: '/recruiter/candidates', icon: Users },
    { label: 'Interviews', path: '/recruiter/interviews', icon: Calendar },
  ],
  mentor: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Mentees', path: '/mentor/mentees', icon: Users },
    { label: 'Sessions', path: '/mentor/sessions', icon: Calendar },
    { label: 'Project Reviews', path: '/mentor/projects', icon: FolderKanban },
  ],
  trainer: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Courses', path: '/trainer/courses', icon: BookOpen },
    { label: 'Batches', path: '/trainer/batches', icon: Users },
    { label: 'Assessments', path: '/trainer/assessments', icon: FileText },
    { label: 'Certificates', path: '/trainer/certificates', icon: Award },
  ],
  alumni: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Network', path: '/alumni/network', icon: Users },
    { label: 'Referrals', path: '/alumni/referrals', icon: Handshake },
    { label: 'Events', path: '/alumni/events', icon: Calendar },
  ],
  super_admin: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Colleges', path: '/admin/colleges', icon: Building2 },
    { label: 'Companies', path: '/admin/companies', icon: Briefcase },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Mentor Approvals', path: '/admin/mentor-approvals', icon: ShieldCheck },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: FileText },
    { label: 'Platform Settings', path: '/admin/settings', icon: Settings },
  ],
};

export function getNavForRole(role) {
  return NAV_CONFIG[role] || [];
}