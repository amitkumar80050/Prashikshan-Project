import { useState, useMemo } from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  Edit3,
  Pin,
  PinOff,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Calendar,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Eye,
  RefreshCw,
  Users,
  Radio,
  FileText,
  X,
  ChevronDown,
  ChevronUp,
  Globe,
  GraduationCap,
  Building2,
  Briefcase,
  Wrench,
  Sparkles,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import {
  useGetAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useUpdateAnnouncementMutation,
  useDeleteAnnouncementMutation,
} from './adminApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import AdminNav from './components/AdminNav';

// Category definitions with styling and icons
const CATEGORIES = {
  general: {
    label: 'General Notice',
    icon: Megaphone,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    iconColor: 'text-slate-600 dark:text-slate-400',
    cardBorder: 'border-slate-200 dark:border-slate-800',
  },
  update: {
    label: 'Platform Update',
    icon: Sparkles,
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    iconColor: 'text-blue-600 dark:text-blue-400',
    cardBorder: 'border-blue-200 dark:border-blue-900/60',
  },
  urgent: {
    label: 'Urgent Alert',
    icon: AlertCircle,
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    iconColor: 'text-rose-600 dark:text-rose-400',
    cardBorder: 'border-rose-300 dark:border-rose-900',
  },
  maintenance: {
    label: 'Maintenance',
    icon: Wrench,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    iconColor: 'text-amber-600 dark:text-amber-400',
    cardBorder: 'border-amber-200 dark:border-amber-900/60',
  },
  event: {
    label: 'Event / Hackathon',
    icon: Calendar,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    cardBorder: 'border-emerald-200 dark:border-emerald-900/60',
  },
  opportunity: {
    label: 'Career Opportunity',
    icon: Briefcase,
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
    iconColor: 'text-purple-600 dark:text-purple-400',
    cardBorder: 'border-purple-200 dark:border-purple-900/60',
  },
};

// Priority configurations
const PRIORITIES = {
  urgent: {
    label: 'Urgent',
    dot: 'bg-rose-500 animate-pulse',
    textColor: 'text-rose-700 dark:text-rose-400',
    pill: 'bg-rose-100/80 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  },
  high: {
    label: 'High',
    dot: 'bg-amber-500',
    textColor: 'text-amber-700 dark:text-amber-400',
    pill: 'bg-amber-100/80 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  },
  normal: {
    label: 'Normal',
    dot: 'bg-blue-500',
    textColor: 'text-blue-700 dark:text-blue-400',
    pill: 'bg-blue-100/80 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  },
  low: {
    label: 'Low',
    dot: 'bg-slate-400',
    textColor: 'text-slate-600 dark:text-slate-400',
    pill: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
};

// Roles mapping
const ROLE_OPTIONS = [
  { id: 'student', label: 'Students', icon: GraduationCap },
  { id: 'college', label: 'Colleges', icon: Building2 },
  { id: 'company', label: 'Companies', icon: Briefcase },
  { id: 'mentor', label: 'Mentors', icon: Users },
  { id: 'trainer', label: 'Trainers', icon: Layers },
  { id: 'alumni', label: 'Alumni', icon: GraduationCap },
];

// Pre-packaged professional announcement templates
const TEMPLATES = [
  {
    name: 'Scheduled Maintenance',
    category: 'maintenance',
    priority: 'high',
    targetRoles: [],
    title: 'Scheduled Platform Maintenance: Performance & Security Upgrades',
    body: 'We will be conducting essential infrastructure maintenance on Sunday from 2:00 AM to 4:30 AM IST. During this window, access to the portal and submission systems will be temporarily unavailable. Please make sure to save ongoing assessments or draft applications ahead of time.',
    actionLabel: 'System Status',
    actionUrl: '#status',
  },
  {
    name: 'Feature Release',
    category: 'update',
    priority: 'normal',
    targetRoles: [],
    title: 'New Feature: Interactive Team Collaboration & Live Chat',
    body: 'We are thrilled to launch the all-new Prashikshan Team Workspace! Students, mentors, and placement officers can now collaborate in real-time, share files securely, and schedule video check-ins directly within active projects.',
    actionLabel: 'Explore Workspace',
    actionUrl: '/teams',
  },
  {
    name: 'Hackathon Alert',
    category: 'event',
    priority: 'high',
    targetRoles: ['student', 'college'],
    title: 'Registrations Open: Prashikshan National Innovation Hackathon 2026',
    body: 'Showcase your engineering and innovation prowess! Register your team of 2-4 members for the upcoming national hackathon featuring problem statements from premier tech enterprises. Over ₹2.5 Lakhs in cash prizes and exclusive fast-track interview opportunities.',
    actionLabel: 'Register Team',
    actionUrl: '/hackathons',
  },
  {
    name: 'Urgent Profile Verification',
    category: 'urgent',
    priority: 'urgent',
    targetRoles: ['student'],
    title: 'Mandatory: Complete Academic Credential Verification by Friday',
    body: 'All students participating in the upcoming campus hiring rounds must upload verified grade transcripts and institutional ID cards. Unverified accounts will be omitted from recruiter shortlist exports starting Saturday morning.',
    actionLabel: 'Verify Now',
    actionUrl: '/profile',
  },
];

export default function AnnouncementsPage() {
  const { data: rawAnnouncements = [], isLoading, isFetching, refetch } = useGetAnnouncementsQuery();
  const [createAnnouncement, { isLoading: isCreating }] = useCreateAnnouncementMutation();
  const [updateAnnouncement, { isLoading: isUpdating }] = useUpdateAnnouncementMutation();
  const [deleteAnnouncement, { isLoading: isDeleting }] = useDeleteAnnouncementMutation();

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('pinned_first');

  // Expanded cards tracker for long bodies
  const [expandedIds, setExpandedIds] = useState(new Set());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('compose'); // 'compose' | 'preview'
  const [editingId, setEditingId] = useState(null); // null when creating

  // Form Fields
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('normal');
  const [targetRoles, setTargetRoles] = useState([]); // empty = everyone
  const [isPinned, setIsPinned] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [expiresAt, setExpiresAt] = useState('');
  const [actionLabel, setActionLabel] = useState('');
  const [actionUrl, setActionUrl] = useState('');

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Toast feedback state
  const [toast, setToast] = useState(null);
  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Copied text helper
  const [copiedId, setCopiedId] = useState(null);
  const handleCopyText = (announcement) => {
    const text = `${announcement.title}\n\n${announcement.body}${
      announcement.actionUrl ? `\n\nLink: ${announcement.actionUrl}` : ''
    }`;
    navigator.clipboard.writeText(text);
    setCopiedId(announcement._id);
    showToast('success', 'Announcement text copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper to normalize audience / targetRoles
  const normalizeRoles = (announcement) => {
    if (Array.isArray(announcement.targetRoles) && announcement.targetRoles.length > 0) {
      return announcement.targetRoles;
    }
    if (announcement.audience && announcement.audience !== 'all') {
      return [announcement.audience];
    }
    return [];
  };

  // Filtered & Sorted Announcements
  const filteredAnnouncements = useMemo(() => {
    return rawAnnouncements.filter((item) => {
      // Search title & body
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(q);
        const matchesBody = item.body?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesBody) return false;
      }

      // Status Filter
      if (statusFilter === 'active' && item.isActive === false) return false;
      if (statusFilter === 'inactive' && item.isActive !== false) return false;

      // Category Filter
      if (categoryFilter !== 'all') {
        const itemCat = item.category || 'general';
        if (itemCat !== categoryFilter) return false;
      }

      // Audience Filter
      if (audienceFilter !== 'all') {
        const roles = normalizeRoles(item);
        if (roles.length > 0 && !roles.includes(audienceFilter)) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'pinned_first') {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === 'priority') {
        const rank = { urgent: 4, high: 3, normal: 2, low: 1 };
        const rankA = rank[a.priority] || 2;
        const rankB = rank[b.priority] || 2;
        return rankB - rankA;
      }
      return 0;
    });
  }, [rawAnnouncements, searchQuery, statusFilter, categoryFilter, audienceFilter, sortBy]);

  // Metrics Calculations
  const stats = useMemo(() => {
    const total = rawAnnouncements.length;
    const active = rawAnnouncements.filter((a) => a.isActive !== false).length;
    const pinned = rawAnnouncements.filter((a) => a.isPinned).length;
    const targeted = rawAnnouncements.filter((a) => normalizeRoles(a).length > 0).length;
    return { total, active, pinned, targeted };
  }, [rawAnnouncements]);

  // Form Management Handlers
  const resetForm = () => {
    setTitle('');
    setBody('');
    setCategory('general');
    setPriority('normal');
    setTargetRoles([]);
    setIsPinned(false);
    setIsActive(true);
    setExpiresAt('');
    setActionLabel('');
    setActionUrl('');
    setEditingId(null);
    setModalTab('compose');
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setTitle(item.title || '');
    setBody(item.body || '');
    setCategory(item.category || 'general');
    setPriority(item.priority || 'normal');
    setTargetRoles(normalizeRoles(item));
    setIsPinned(Boolean(item.isPinned));
    setIsActive(item.isActive !== false);
    setExpiresAt(item.expiresAt ? new Date(item.expiresAt).toISOString().slice(0, 16) : '');
    setActionLabel(item.actionLabel || '');
    setActionUrl(item.actionUrl || '');
    setModalTab('compose');
    setIsModalOpen(true);
  };

  const handleDuplicate = (item) => {
    resetForm();
    setTitle(`(Copy) ${item.title || ''}`);
    setBody(item.body || '');
    setCategory(item.category || 'general');
    setPriority(item.priority || 'normal');
    setTargetRoles(normalizeRoles(item));
    setIsPinned(false);
    setIsActive(true);
    setActionLabel(item.actionLabel || '');
    setActionUrl(item.actionUrl || '');
    setIsModalOpen(true);
    showToast('info', 'Announcement cloned into compose form');
  };

  const applyTemplate = (tmpl) => {
    setTitle(tmpl.title);
    setBody(tmpl.body);
    setCategory(tmpl.category);
    setPriority(tmpl.priority);
    setTargetRoles(tmpl.targetRoles);
    setActionLabel(tmpl.actionLabel || '');
    setActionUrl(tmpl.actionUrl || '');
    showToast('info', `Loaded template: ${tmpl.name}`);
  };

  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      showToast('error', 'Please provide both title and announcement body.');
      return;
    }

    const payload = {
      title: title.trim(),
      body: body.trim(),
      category,
      priority,
      targetRoles,
      isPinned,
      isActive,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      actionLabel: actionLabel.trim() || undefined,
      actionUrl: actionUrl.trim() || undefined,
    };

    try {
      if (editingId) {
        await updateAnnouncement({ id: editingId, ...payload }).unwrap();
        showToast('success', 'Announcement updated successfully');
      } else {
        await createAnnouncement(payload).unwrap();
        showToast('success', 'New announcement broadcasted successfully');
      }
      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      console.error('Save announcement failed:', err);
      showToast('error', err?.data?.message || 'Failed to save announcement');
    }
  };

  // Quick Action: Toggle Pin Status
  const handleTogglePin = async (item) => {
    try {
      const nextPinned = !item.isPinned;
      await updateAnnouncement({ id: item._id, isPinned: nextPinned }).unwrap();
      showToast('success', nextPinned ? 'Announcement pinned to top' : 'Announcement unpinned');
    } catch (err) {
      showToast('error', 'Failed to update pin status');
    }
  };

  // Quick Action: Toggle Active Status
  const handleToggleActive = async (item) => {
    try {
      const nextActive = item.isActive === false;
      await updateAnnouncement({ id: item._id, isActive: nextActive }).unwrap();
      showToast('success', nextActive ? 'Announcement published' : 'Announcement paused (drafted)');
    } catch (err) {
      showToast('error', 'Failed to toggle status');
    }
  };

  // Delete Handler
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAnnouncement(deleteTarget._id).unwrap();
      showToast('success', 'Announcement removed permanently');
      setDeleteTarget(null);
    } catch (err) {
      showToast('error', 'Failed to delete announcement');
    }
  };

  // Toggle card body expand
  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <AdminNav />

      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-ink-200 bg-white px-4 py-3 shadow-xl transition-all duration-300 dark:border-ink-700 dark:bg-ink-900">
          {toast.type === 'success' && <CheckCircle2 size={18} className="text-emerald-500" />}
          {toast.type === 'error' && <AlertCircle size={18} className="text-rose-500" />}
          {toast.type === 'info' && <Sparkles size={18} className="text-blue-500" />}
          <span className="text-sm font-medium text-ink-900 dark:text-ink-100">{toast.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              Announcements & Broadcasts
            </h1>
            <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-semibold text-accent-800 dark:bg-accent-950/70 dark:text-accent-300">
              Live Feed
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Create, schedule, pin, and target broadcasts across students, colleges, and corporate partners.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </Button>

          <Button
            variant="accent"
            size="md"
            onClick={openCreateModal}
            className="flex items-center gap-2 shadow-sm"
          >
            <Plus size={16} />
            <span>New Announcement</span>
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Total Broadcasts
            </span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Megaphone size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-ink-900 dark:text-white">{stats.total}</div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Platform announcements created</p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Active Broadcasts
            </span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Radio size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.active}
          </div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Currently visible in feeds</p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Pinned Highlights
            </span>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Pin size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {stats.pinned}
          </div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Sticky atop user dashboards</p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Segmented Targets
            </span>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-600 dark:text-purple-400">
            {stats.targeted}
          </div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Cohort-specific messages</p>
        </div>
      </div>

      {/* Search and Interactive Filter Bar */}
      <div className="space-y-3 rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-ink-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search announcements by title or content..."
              className="w-full rounded-lg border border-ink-200 bg-ink-50/50 py-2 pl-9 pr-8 text-sm text-ink-900 outline-none transition-all placeholder:text-ink-400 focus:border-accent-500 focus:bg-white focus:ring-2 focus:ring-accent-500/20 dark:border-ink-700 dark:bg-ink-800/50 dark:text-white dark:placeholder:text-ink-500 dark:focus:border-accent-400 dark:focus:bg-ink-800"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Quick Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Audience Filter */}
            <select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value)}
              className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="all">Audience: All Roles</option>
              <option value="student">🎓 Students</option>
              <option value="college">🏛 Colleges</option>
              <option value="company">🏢 Companies</option>
              <option value="mentor">🤝 Mentors</option>
              <option value="trainer">💼 Trainers</option>
              <option value="alumni">🎓 Alumni</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="all">Category: All Types</option>
              <option value="general">📢 General Notice</option>
              <option value="update">✨ Platform Update</option>
              <option value="urgent">🚨 Urgent Alert</option>
              <option value="maintenance">🔧 Maintenance</option>
              <option value="event">📅 Event / Hackathon</option>
              <option value="opportunity">💼 Career Opportunity</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="all">Status: All</option>
              <option value="active">🟢 Active Only</option>
              <option value="inactive">⚪ Paused / Drafts</option>
            </select>

            {/* Sort Filter */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="pinned_first">📌 Pinned First</option>
              <option value="newest">🕒 Newest First</option>
              <option value="oldest">⏳ Oldest First</option>
              <option value="priority">🔥 High Priority First</option>
            </select>

            {/* Clear Filters Button if any active */}
            {(searchQuery || audienceFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setAudienceFilter('all');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-ink-100 px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
              >
                <X size={12} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Counter Info Bar */}
        <div className="flex items-center justify-between border-t border-ink-100 pt-2 text-xs text-ink-500 dark:border-ink-800 dark:text-ink-400">
          <span>
            Showing <strong className="font-semibold text-ink-800 dark:text-white">{filteredAnnouncements.length}</strong>{' '}
            of {rawAnnouncements.length} announcements
          </span>
          <span className="hidden sm:inline">
            Click cards to toggle pin, pause broadcast, edit, or copy details.
          </span>
        </div>
      </div>

      {/* Main List of Announcement Cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900"
            >
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-lg bg-ink-200 dark:bg-ink-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-ink-200 dark:bg-ink-800" />
                  <div className="h-3 w-3/4 rounded bg-ink-200 dark:bg-ink-800" />
                  <div className="h-3 w-1/4 rounded bg-ink-200 dark:bg-ink-800" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredAnnouncements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400">
            <Megaphone size={28} />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold text-ink-900 dark:text-white">
            {rawAnnouncements.length === 0 ? 'No announcements posted yet' : 'No announcements match your filter'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">
            {rawAnnouncements.length === 0
              ? 'Broadcast important notifications, deadlines, scheduled maintenance, and new features to all portal users.'
              : 'Try clearing your search query or loosening your category and audience filters.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {rawAnnouncements.length === 0 ? (
              <Button variant="accent" onClick={openCreateModal} className="flex items-center gap-2">
                <Plus size={16} /> Create First Announcement
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setAudienceFilter('all');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
              >
                Clear All Filters
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredAnnouncements.map((announcement) => {
            const cat = CATEGORIES[announcement.category] || CATEGORIES.general;
            const CategoryIcon = cat.icon;
            const prio = PRIORITIES[announcement.priority] || PRIORITIES.normal;
            const roles = normalizeRoles(announcement);
            const isExpanded = expandedIds.has(announcement._id);
            const isInactive = announcement.isActive === false;
            const isExpired = announcement.expiresAt && new Date(announcement.expiresAt) < new Date();

            return (
              <div
                key={announcement._id}
                className={`group relative overflow-hidden rounded-xl border bg-white p-5 shadow-sm transition-all duration-200 dark:bg-ink-900 ${
                  announcement.isPinned
                    ? 'border-amber-300 ring-1 ring-amber-300/40 bg-gradient-to-r from-amber-50/40 via-white to-white dark:border-amber-700/60 dark:from-amber-950/20 dark:via-ink-900 dark:to-ink-900 dark:ring-amber-500/20'
                    : isInactive
                    ? 'border-ink-200 bg-ink-50/30 opacity-75 dark:border-ink-800 dark:bg-ink-900/60'
                    : 'border-ink-200 hover:border-ink-300 hover:shadow-md dark:border-ink-800 dark:hover:border-ink-700'
                }`}
              >
                {/* Pinned Ribbon Badge */}
                {announcement.isPinned && (
                  <div className="absolute -right-12 top-6 flex w-40 rotate-45 items-center justify-center bg-gradient-to-r from-amber-400 to-amber-500 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-950 shadow-sm">
                    Pinned
                  </div>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  {/* Left: Icon & Main Content */}
                  <div className="flex flex-1 items-start gap-4">
                    {/* Category Icon Bubble */}
                    <div
                      className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border ${cat.badgeClass}`}
                    >
                      <CategoryIcon size={20} className={cat.iconColor} />
                    </div>

                    <div className="flex-1 space-y-1.5">
                      {/* Top Badges Row */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Pinned Pill */}
                        {announcement.isPinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                            <Pin size={11} className="fill-amber-600 dark:fill-amber-300" />
                            Pinned
                          </span>
                        )}

                        {/* Category Pill */}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.badgeClass}`}
                        >
                          {cat.label}
                        </span>

                        {/* Priority Pill */}
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${prio.pill}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${prio.dot}`} />
                          {prio.label} Priority
                        </span>

                        {/* Audience Badges */}
                        {roles.length === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <Globe size={11} /> Everyone
                          </span>
                        ) : (
                          roles.map((r) => {
                            const matchRole = ROLE_OPTIONS.find((opt) => opt.id === r);
                            const RoleIcon = matchRole?.icon || Users;
                            return (
                              <span
                                key={r}
                                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                              >
                                <RoleIcon size={11} />
                                {matchRole?.label || r}
                              </span>
                            );
                          })
                        )}

                        {/* Status Switch Badge */}
                        <button
                          type="button"
                          onClick={() => handleToggleActive(announcement)}
                          title={isInactive ? 'Click to activate / broadcast' : 'Click to pause / unpublish'}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium transition ${
                            isInactive
                              ? 'bg-ink-100 text-ink-600 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-ink-800 dark:text-ink-400'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-amber-100 hover:text-amber-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${isInactive ? 'bg-ink-400' : 'bg-emerald-500'}`}
                          />
                          {isInactive ? 'Paused / Draft' : 'Active'}
                        </button>

                        {/* Expiration warning badge if applicable */}
                        {isExpired && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
                            <Clock size={11} /> Expired
                          </span>
                        )}
                      </div>

                      {/* Announcement Title */}
                      <h2 className="font-display text-base font-semibold text-ink-900 group-hover:text-primary-700 dark:text-white dark:group-hover:text-primary-400">
                        {announcement.title}
                      </h2>

                      {/* Announcement Body */}
                      <div className="text-sm text-ink-600 dark:text-ink-300">
                        <p className={!isExpanded && announcement.body?.length > 200 ? 'line-clamp-2' : 'whitespace-pre-line'}>
                          {announcement.body}
                        </p>
                        {announcement.body?.length > 200 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(announcement._id)}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent-700 hover:underline dark:text-accent-400"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp size={13} /> Show less
                              </>
                            ) : (
                              <>
                                <ChevronDown size={13} /> Read more
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Action Button CTA if link exists */}
                      {announcement.actionUrl && (
                        <div className="pt-2">
                          <a
                            href={announcement.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-accent-300 bg-accent-50/80 px-3 py-1.5 text-xs font-semibold text-ink-950 transition hover:bg-accent-100 dark:border-accent-700 dark:bg-accent-950/40 dark:text-accent-200 dark:hover:bg-accent-900/60"
                          >
                            <span>{announcement.actionLabel || 'Learn More'}</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      )}

                      {/* Footer Details: Posted by & Timestamp */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-ink-400 dark:text-ink-500">
                        <span>
                          Posted on {new Date(announcement.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>

                        {announcement.postedBy && (
                          <span>
                            by{' '}
                            <strong className="font-medium text-ink-700 dark:text-ink-300">
                              {announcement.postedBy.name ||
                                `${announcement.postedBy.firstName || ''} ${announcement.postedBy.lastName || ''}`.trim() ||
                                'Admin'}
                            </strong>
                          </span>
                        )}

                        {announcement.expiresAt && !isExpired && (
                          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <Clock size={12} />
                            Expires on {new Date(announcement.expiresAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Action Controls */}
                  <div className="flex items-center gap-1 self-end sm:self-start">
                    {/* Pin / Unpin Button */}
                    <button
                      type="button"
                      onClick={() => handleTogglePin(announcement)}
                      title={announcement.isPinned ? 'Unpin announcement' : 'Pin to top of feeds'}
                      className={`rounded-lg p-2 transition ${
                        announcement.isPinned
                          ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/50 dark:text-amber-200'
                          : 'text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200'
                      }`}
                    >
                      {announcement.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                    </button>

                    {/* Edit Announcement */}
                    <button
                      type="button"
                      onClick={() => openEditModal(announcement)}
                      title="Edit announcement"
                      className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                    >
                      <Edit3 size={16} />
                    </button>

                    {/* Duplicate Announcement */}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(announcement)}
                      title="Duplicate as new draft"
                      className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                    >
                      <FileText size={16} />
                    </button>

                    {/* Copy Text */}
                    <button
                      type="button"
                      onClick={() => handleCopyText(announcement)}
                      title="Copy announcement copy"
                      className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                    >
                      {copiedId === announcement._id ? (
                        <Check size={16} className="text-emerald-600" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>

                    {/* Delete Announcement */}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(announcement)}
                      title="Delete announcement"
                      className="rounded-lg p-2 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compose & Edit Announcement Modal */}
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Announcement' : 'Compose New Announcement'}
        subtitle="Broadcast notices, alerts, and opportunity highlights across the portal."
        size="lg"
      >
        <div className="space-y-4">
          {/* Dual Tab Switcher: Compose vs Live Preview */}
          <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalTab('compose')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  modalTab === 'compose'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800'
                }`}
              >
                Compose Message
              </button>
              <button
                type="button"
                onClick={() => setModalTab('preview')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  modalTab === 'preview'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800'
                }`}
              >
                <Eye size={13} />
                Live Feed Preview
              </button>
            </div>

            {/* Quick Templates Selector (Only on create) */}
            {!editingId && modalTab === 'compose' && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-ink-400">Template:</span>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const tmpl = TEMPLATES.find((t) => t.name === e.target.value);
                    if (tmpl) applyTemplate(tmpl);
                  }}
                  className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs font-medium text-ink-800 outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
                >
                  <option value="" disabled>
                    Choose preset…
                  </option>
                  {TEMPLATES.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Tab 1: Compose Form */}
          {modalTab === 'compose' && (
            <form onSubmit={handleSaveAnnouncement} className="space-y-4">
              {/* Title Field */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                  Announcement Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Scheduled Platform Maintenance & System Updates"
                  required
                  maxLength={160}
                  className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none transition focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
                <div className="mt-1 flex justify-between text-[11px] text-ink-400">
                  <span>Keep titles concise, clear, and action-oriented.</span>
                  <span>{title.length}/160</span>
                </div>
              </div>

              {/* Category & Priority Row */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Category Picker */}
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                    Category Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="general">📢 General Notice</option>
                    <option value="update">✨ Platform Update</option>
                    <option value="urgent">🚨 Urgent Alert</option>
                    <option value="maintenance">🔧 Maintenance</option>
                    <option value="event">📅 Event / Hackathon</option>
                    <option value="opportunity">💼 Career Opportunity</option>
                  </select>
                </div>

                {/* Priority Picker */}
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="normal">🔵 Normal Priority</option>
                    <option value="high">🟡 High Priority</option>
                    <option value="urgent">🔴 Urgent / Critical</option>
                    <option value="low">⚪ Low Priority</option>
                  </select>
                </div>
              </div>

              {/* Target Audience Roles */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                  Target Audience
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetRoles([])}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      targetRoles.length === 0
                        ? 'bg-ink-900 text-white dark:bg-accent-600 dark:text-white'
                        : 'border border-ink-200 bg-white text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300'
                    }`}
                  >
                    <Globe size={13} />
                    <span>Everyone (All Users)</span>
                  </button>

                  {ROLE_OPTIONS.map((opt) => {
                    const isSelected = targetRoles.includes(opt.id);
                    const OptIcon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setTargetRoles(targetRoles.filter((r) => r !== opt.id));
                          } else {
                            setTargetRoles([...targetRoles, opt.id]);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          isSelected
                            ? 'bg-primary-600 text-white dark:bg-primary-500'
                            : 'border border-ink-200 bg-white text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300'
                        }`}
                      >
                        <OptIcon size={13} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[11px] text-ink-400">
                  {targetRoles.length === 0
                    ? 'Delivered to all students, colleges, companies, mentors, and trainers.'
                    : `Delivered only to: ${targetRoles.join(', ')}.`}
                </p>
              </div>

              {/* Message Body Field */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                  Announcement Message / Body *
                </label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={4}
                  placeholder="Compose your broadcast message in detail. Paragraph breaks will be formatted nicely for users..."
                  required
                  className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none transition focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              {/* Optional Call to Action Button */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                    Action Button Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={actionLabel}
                    onChange={(e) => setActionLabel(e.target.value)}
                    placeholder="e.g., Register Now, Learn More"
                    className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                    Action Link / URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={actionUrl}
                    onChange={(e) => setActionUrl(e.target.value)}
                    placeholder="e.g., /hackathons or https://..."
                    className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Broadcast Options: Pin, Active, Expiry */}
              <div className="rounded-xl border border-ink-100 bg-ink-50/50 p-3.5 space-y-3 dark:border-ink-800 dark:bg-ink-800/40">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* Pin to Top Checkbox */}
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-ink-800 dark:text-ink-200">
                    <input
                      type="checkbox"
                      checked={isPinned}
                      onChange={(e) => setIsPinned(e.target.checked)}
                      className="h-4 w-4 rounded border-ink-300 text-amber-500 focus:ring-amber-400"
                    />
                    <span>Pin to top of dashboards</span>
                  </label>

                  {/* Active / Publish Checkbox */}
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-ink-800 dark:text-ink-200">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="h-4 w-4 rounded border-ink-300 text-emerald-500 focus:ring-emerald-400"
                    />
                    <span>Publish immediately (Active)</span>
                  </label>
                </div>

                {/* Expiration Date Picker */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1 border-t border-ink-100 dark:border-ink-700/60 text-xs">
                  <span className="text-ink-600 dark:text-ink-300 font-medium">Auto-Expire Broadcast (Optional):</span>
                  <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs text-ink-800 outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
                  />
                  {expiresAt && (
                    <button
                      type="button"
                      onClick={() => setExpiresAt('')}
                      className="text-xs text-rose-500 hover:underline"
                    >
                      Clear expiry
                    </button>
                  )}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="accent"
                  disabled={isCreating || isUpdating}
                  className="min-w-[130px]"
                >
                  {isCreating || isUpdating
                    ? 'Publishing…'
                    : editingId
                    ? 'Save Changes'
                    : 'Post Announcement'}
                </Button>
              </div>
            </form>
          )}

          {/* Tab 2: Live Feed Preview */}
          {modalTab === 'preview' && (
            <div className="space-y-4 py-2">
              <p className="text-xs text-ink-500 dark:text-ink-400">
                This is exactly how your announcement card appears in the recipient&apos;s notification feed:
              </p>

              {/* Preview Card */}
              <div
                className={`overflow-hidden rounded-xl border bg-white p-5 shadow-sm dark:bg-ink-900 ${
                  isPinned
                    ? 'border-amber-300 ring-1 ring-amber-300/40 bg-gradient-to-r from-amber-50/40 via-white to-white dark:border-amber-700/60 dark:from-amber-950/20 dark:via-ink-900 dark:to-ink-900'
                    : 'border-ink-200 dark:border-ink-800'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Category Bubble */}
                  <div
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border ${
                      (CATEGORIES[category] || CATEGORIES.general).badgeClass
                    }`}
                  >
                    {(() => {
                      const CatIcon = (CATEGORIES[category] || CATEGORIES.general).icon;
                      return <CatIcon size={20} className={(CATEGORIES[category] || CATEGORIES.general).iconColor} />;
                    })()}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                          <Pin size={11} className="fill-amber-600 dark:fill-amber-300" />
                          Pinned
                        </span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          (CATEGORIES[category] || CATEGORIES.general).badgeClass
                        }`}
                      >
                        {(CATEGORIES[category] || CATEGORIES.general).label}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          (PRIORITIES[priority] || PRIORITIES.normal).pill
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${(PRIORITIES[priority] || PRIORITIES.normal).dot}`} />
                        {(PRIORITIES[priority] || PRIORITIES.normal).label} Priority
                      </span>

                      {targetRoles.length === 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <Globe size={11} /> Everyone
                        </span>
                      ) : (
                        targetRoles.map((r) => (
                          <span
                            key={r}
                            className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                          >
                            <Users size={11} /> {r}
                          </span>
                        ))
                      )}

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-400'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-ink-400'}`} />
                        {isActive ? 'Active' : 'Draft'}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-semibold text-ink-900 dark:text-white">
                      {title || 'Announcement Title Preview'}
                    </h2>

                    <p className="whitespace-pre-line text-sm text-ink-600 dark:text-ink-300">
                      {body || 'Your message body will be displayed here with neat paragraph formatting.'}
                    </p>

                    {actionUrl && (
                      <div className="pt-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-accent-300 bg-accent-50/80 px-3 py-1.5 text-xs font-semibold text-ink-950 dark:border-accent-700 dark:bg-accent-950/40 dark:text-accent-200">
                          <span>{actionLabel || 'Learn More'}</span>
                          <ExternalLink size={12} />
                        </span>
                      </div>
                    )}

                    <div className="pt-2 text-xs text-ink-400 dark:text-ink-500">
                      Just now by Super Admin
                    </div>
                  </div>
                </div>
              </div>

              {/* Action bar inside preview */}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalTab('compose')}>
                  Back to Compose
                </Button>
                <Button
                  variant="accent"
                  onClick={handleSaveAnnouncement}
                  disabled={isCreating || isUpdating}
                >
                  {editingId ? 'Save Changes' : 'Broadcast Now'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Announcement"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink-900 dark:text-white">
                Are you sure you want to delete this announcement?
              </p>
              <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
                &ldquo;<span className="font-medium text-ink-800 dark:text-ink-200">{deleteTarget?.title}</span>&rdquo;
              </p>
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                This broadcast will be permanently deleted and immediately removed from all user feeds.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? 'Deleting…' : 'Delete Permanently'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
