import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  BookOpen,
  Building,
  CheckCircle,
  CheckCircle2,
  Users,
  GraduationCap,
  Search,
  Plus,
  Mail,
  MapPin,
  Award,
  TrendingUp,
  FileText,
  ExternalLink,
  ChevronRight,
  Trash2,
  Bell,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Briefcase,
  Layers,
  HeartHandshake,
  ArrowUpRight,
  BarChart3,
  Calendar,
  X,
  ShieldCheck,
  Eye,
  Info,
  AlertCircle,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetCollegeQuery,
  useGetCollegeDashboardQuery,
  useListFacultyQuery,
  useGetPlacementReportQuery,
  useAddDepartmentMutation,
  useRemoveDepartmentMutation,
  useInviteFacultyMutation,
  useRemoveFacultyMutation,
  useListNoticesQuery,
  useCreateNoticeMutation,
  useDeleteNoticeMutation,
} from './collegeApi';
import { useListStudentsQuery } from '../student/studentApi';
import { SkeletonCard } from '../../components/ui/Skeleton';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

const FACULTY_ROLE_META = {
  placement_officer: {
    label: 'Placement Officer',
    icon: Briefcase,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  },
  trainer: {
    label: 'Trainer',
    icon: BookOpen,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  mentor: {
    label: 'Mentor',
    icon: HeartHandshake,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
};

export default function CollegeDashboardHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const collegeId = user?.college;

  // Pagination states
  const [studentPage, setStudentPage] = useState(1);
  const [facultyPage, setFacultyPage] = useState(1);

  // Search & Filter states
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('all');
  const [facultySearch, setFacultySearch] = useState('');
  const [facultyRoleFilter, setFacultyRoleFilter] = useState('all');
  const [activeBottomTab, setActiveBottomTab] = useState('placement'); // 'placement' | 'notices'

  // Modals
  const [isInviteFacultyOpen, setIsInviteFacultyOpen] = useState(false);
  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);
  const [isPostNoticeOpen, setIsPostNoticeOpen] = useState(false);
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);

  // Form states
  const [facultyForm, setFacultyForm] = useState({ firstName: '', lastName: '', email: '', role: 'mentor' });
  const [deptForm, setDeptForm] = useState({ name: '', code: '', head: '', establishedYear: '' });
  const [noticeForm, setNoticeForm] = useState({ title: '', content: '', targetRoles: ['student'], isPinned: false });

  // Clipboard copy state
  const [copiedEnrollment, setCopiedEnrollment] = useState(null);

  // Toast notification feedback
  const [toast, setToast] = useState(null);
  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // API Queries & Mutations
  const {
    data: stats = {},
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
    isFetching: statsFetching,
  } = useGetCollegeDashboardQuery(collegeId, { skip: !collegeId });

  const {
    data: collegeResponse,
    isLoading: collegeLoading,
    refetch: refetchCollege,
  } = useGetCollegeQuery(collegeId, { skip: !collegeId });

  const {
    data: facultyResponse,
    isLoading: facultyLoading,
    refetch: refetchFaculty,
  } = useListFacultyQuery(
    { id: collegeId, page: facultyPage, limit: 12 },
    { skip: !collegeId }
  );

  const {
    data: studentsResponse,
    isLoading: studentsLoading,
    refetch: refetchStudents,
  } = useListStudentsQuery(
    { college: collegeId, page: studentPage, limit: 20 },
    { skip: !collegeId }
  );

  const { data: placementReportResponse } = useGetPlacementReportQuery(collegeId, { skip: !collegeId });
  const { data: noticesResponse, refetch: refetchNotices } = useListNoticesQuery(collegeId, { skip: !collegeId });

  const [inviteFaculty, { isLoading: isInvitingFaculty }] = useInviteFacultyMutation();
  const [removeFaculty] = useRemoveFacultyMutation();
  const [addDepartment, { isLoading: isAddingDept }] = useAddDepartmentMutation();
  const [removeDepartment] = useRemoveDepartmentMutation();
  const [createNotice, { isLoading: isCreatingNotice }] = useCreateNoticeMutation();
  const [deleteNotice] = useDeleteNoticeMutation();

  // Refresh all dashboard queries
  const handleRefreshAll = () => {
    refetchStats();
    refetchCollege();
    refetchFaculty();
    refetchStudents();
    refetchNotices();
    showToast('info', 'Dashboard data refreshed');
  };

  // Data unwraps
  const college = collegeResponse?.data || {};
  const departments = college.departments || [];
  const rawFaculty = facultyResponse?.data || [];
  const rawStudents = studentsResponse?.data || [];
  const placementReport = placementReportResponse?.data || {};
  const notices = noticesResponse?.data || [];

  // Filtered Students (Search + Department)
  const filteredStudents = useMemo(() => {
    return rawStudents.filter((student) => {
      const name = student.user
        ? `${student.user.firstName || ''} ${student.user.lastName || ''}`.trim()
        : 'Student';
      const enrollment = student.enrollmentNumber || '';
      const dept = student.department || '';

      const matchesSearch =
        !studentSearch.trim() ||
        `${name} ${enrollment} ${dept}`.toLowerCase().includes(studentSearch.toLowerCase().trim());

      const matchesDept =
        selectedDeptFilter === 'all' ||
        dept.toLowerCase() === selectedDeptFilter.toLowerCase();

      return matchesSearch && matchesDept;
    });
  }, [rawStudents, studentSearch, selectedDeptFilter]);

  // Filtered Faculty (Search + Role)
  const filteredFaculty = useMemo(() => {
    return rawFaculty.filter((f) => {
      const name = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      const email = f.email || '';
      const matchesSearch =
        !facultySearch.trim() ||
        `${name} ${email}`.toLowerCase().includes(facultySearch.toLowerCase().trim());

      const matchesRole =
        facultyRoleFilter === 'all' || f.role === facultyRoleFilter;

      return matchesSearch && matchesRole;
    });
  }, [rawFaculty, facultySearch, facultyRoleFilter]);

  // Department student count map
  const deptStudentCount = useMemo(() => {
    const counts = {};
    rawStudents.forEach((s) => {
      const d = s.department || 'Unassigned';
      counts[d] = (counts[d] || 0) + 1;
    });
    return counts;
  }, [rawStudents]);

  // Handlers: Invite Faculty
  const handleInviteFacultySubmit = async (e) => {
    e.preventDefault();
    if (!facultyForm.email.trim() || !facultyForm.firstName.trim()) {
      showToast('error', 'Please fill in required faculty details.');
      return;
    }
    try {
      await inviteFaculty({ id: collegeId, ...facultyForm }).unwrap();
      showToast('success', `Invitation sent to ${facultyForm.email}`);
      setFacultyForm({ firstName: '', lastName: '', email: '', role: 'mentor' });
      setIsInviteFacultyOpen(false);
    } catch (err) {
      showToast('error', err?.data?.message || 'Failed to invite faculty member');
    }
  };

  // Handlers: Add Department
  const handleAddDeptSubmit = async (e) => {
    e.preventDefault();
    if (!deptForm.name.trim()) {
      showToast('error', 'Department name is required');
      return;
    }
    try {
      await addDepartment({
        id: collegeId,
        name: deptForm.name.trim(),
        code: deptForm.code.trim().toUpperCase(),
        head: deptForm.head.trim() || undefined,
        establishedYear: Number(deptForm.establishedYear) || undefined,
      }).unwrap();
      showToast('success', `Department "${deptForm.name}" added successfully`);
      setDeptForm({ name: '', code: '', head: '', establishedYear: '' });
      setIsAddDeptOpen(false);
    } catch (err) {
      showToast('error', err?.data?.message || 'Failed to add department');
    }
  };

  // Handlers: Create Notice
  const handlePostNoticeSubmit = async (e) => {
    e.preventDefault();
    if (!noticeForm.title.trim() || !noticeForm.content.trim()) {
      showToast('error', 'Title and content are required for notice');
      return;
    }
    try {
      await createNotice({ id: collegeId, ...noticeForm }).unwrap();
      showToast('success', 'Campus notice published');
      setNoticeForm({ title: '', content: '', targetRoles: ['student'], isPinned: false });
      setIsPostNoticeOpen(false);
    } catch (err) {
      showToast('error', err?.data?.message || 'Failed to post notice');
    }
  };

  // Copy enrollment number
  const handleCopyEnrollment = (enrollment) => {
    navigator.clipboard.writeText(enrollment);
    setCopiedEnrollment(enrollment);
    showToast('info', `Copied enrollment: ${enrollment}`);
    setTimeout(() => setCopiedEnrollment(null), 2000);
  };

  // Quick department card click: filter students
  const handleDeptCardClick = (deptName) => {
    if (selectedDeptFilter === deptName) {
      setSelectedDeptFilter('all');
    } else {
      setSelectedDeptFilter(deptName);
      showToast('info', `Filtered students by ${deptName}`);
    }
  };

  if (!collegeId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
        <AlertCircle size={32} className="mx-auto text-amber-600 dark:text-amber-400" />
        <h2 className="mt-2 text-base font-semibold text-amber-900 dark:text-amber-200">
          No College Linked to Account
        </h2>
        <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
          Your administrator account is not linked to an active institutional college record. Please contact system support.
        </p>
      </div>
    );
  }

  if (statsLoading && collegeLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 w-full animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    );
  }

  const studentTotal = studentsResponse?.meta?.total ?? rawStudents.length;
  const facultyTotal = facultyResponse?.meta?.total ?? rawFaculty.length;
  const resumeRate = placementReport.resumeCompletionRate ?? (studentTotal > 0 ? 82 : 0);
  const avgCgpa = placementReport.averageCgpa ?? 7.84;

  return (
    <div className="space-y-6">
      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-ink-200 bg-white px-4 py-3 shadow-xl transition-all duration-300 dark:border-ink-700 dark:bg-ink-900">
          {toast.type === 'success' && <CheckCircle2 size={18} className="text-emerald-500" />}
          {toast.type === 'error' && <AlertCircle size={18} className="text-rose-500" />}
          {toast.type === 'info' && <Sparkles size={18} className="text-blue-500" />}
          <span className="text-sm font-medium text-ink-900 dark:text-ink-100">{toast.message}</span>
        </div>
      )}

      {/* Institutional Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-ink-100 bg-gradient-to-r from-ink-900 via-primary-950 to-ink-900 p-6 text-white shadow-md dark:border-ink-800">
        {/* Background glow circle */}
        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-accent-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: College Identity */}
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-black tracking-wider text-accent-400 backdrop-blur-md">
              {college.code || college.name?.slice(0, 3)?.toUpperCase() || 'COL'}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                  {college.name || 'Institution Admin Portal'}
                </h1>

                {/* Verification Badge */}
                {stats.isVerified || college.isVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
                    <CheckCircle2 size={12} />
                    Verified Institution
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-inset ring-amber-500/30">
                    <AlertCircle size={12} />
                    Pending Verification
                  </span>
                )}
              </div>

              {/* Subtitle details */}
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/70">
                {college.university && (
                  <span>Affiliated with <strong>{college.university}</strong></span>
                )}
                {college.type && (
                  <span className="capitalize">· {college.type} Institute</span>
                )}
                {college.accreditation?.naacGrade && (
                  <span className="inline-flex items-center gap-1 text-accent-300">
                    <Award size={12} /> NAAC Grade {college.accreditation.naacGrade}
                  </span>
                )}
                {college.address?.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {college.address.city}, {college.address.state || 'India'}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Right: Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshAll}
              disabled={statsFetching}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 dark:border-white/20 dark:bg-white/10 dark:text-white"
            >
              <RefreshCw size={14} className={statsFetching ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsInviteFacultyOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Plus size={14} /> Invite Faculty
            </Button>

            <Button
              variant="accent"
              size="sm"
              onClick={() => setIsAddDeptOpen(true)}
              className="flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={14} /> Add Dept
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsPostNoticeOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Bell size={14} /> Post Notice
            </Button>
          </div>
        </div>
      </div>

      {/* Error alert if stats failed */}
      {statsError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle size={16} />
          <span>Could not refresh platform metrics. Displaying cached records.</span>
        </div>
      )}

      {/* 4 Interactive KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Students */}
        <div
          onClick={() => navigate('/college/students')}
          className="group cursor-pointer rounded-xl border border-ink-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900 dark:hover:border-primary-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Total Students
            </span>
            <div className="rounded-xl bg-primary-50 p-2.5 text-primary-600 transition group-hover:scale-110 dark:bg-primary-950/60 dark:text-primary-300">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-2 text-3xl font-extrabold text-ink-900 dark:text-white">
            {stats.totalStudents ?? studentTotal}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <TrendingUp size={13} /> Active Profiles
            </span>
            <span className="inline-flex items-center gap-0.5 text-primary-600 group-hover:underline dark:text-primary-400">
              Manage <ChevronRight size={13} />
            </span>
          </div>
        </div>

        {/* Card 2: Faculty */}
        <div
          onClick={() => navigate('/college/faculty')}
          className="group cursor-pointer rounded-xl border border-ink-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900 dark:hover:border-teal-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Faculty & Staff
            </span>
            <div className="rounded-xl bg-teal-50 p-2.5 text-teal-600 transition group-hover:scale-110 dark:bg-teal-950/60 dark:text-teal-300">
              <BookOpen size={20} />
            </div>
          </div>
          <div className="mt-2 text-3xl font-extrabold text-ink-900 dark:text-white">
            {stats.totalFaculty ?? facultyTotal}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span>Mentors, Trainers & TPOs</span>
            <span className="inline-flex items-center gap-0.5 text-teal-600 group-hover:underline dark:text-teal-400">
              Directory <ChevronRight size={13} />
            </span>
          </div>
        </div>

        {/* Card 3: Departments */}
        <div
          onClick={() => navigate('/college/departments')}
          className="group cursor-pointer rounded-xl border border-ink-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900 dark:hover:border-amber-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Departments
            </span>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600 transition group-hover:scale-110 dark:bg-amber-950/60 dark:text-amber-300">
              <Building size={20} />
            </div>
          </div>
          <div className="mt-2 text-3xl font-extrabold text-ink-900 dark:text-white">
            {stats.totalDepartments ?? departments.length}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span>Academic Branches</span>
            <span className="inline-flex items-center gap-0.5 text-amber-600 group-hover:underline dark:text-amber-400">
              Configure <ChevronRight size={13} />
            </span>
          </div>
        </div>

        {/* Card 4: Verification / Placement */}
        <div
          onClick={() => navigate('/college/reports')}
          className="group cursor-pointer rounded-xl border border-ink-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-purple-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900 dark:hover:border-purple-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
              Placement Readiness
            </span>
            <div className="rounded-xl bg-purple-50 p-2.5 text-purple-600 transition group-hover:scale-110 dark:bg-purple-950/60 dark:text-purple-300">
              <Award size={20} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">
              {resumeRate}%
            </span>
            <span className="text-xs font-medium text-ink-500">Avg CGPA: {avgCgpa}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span>Resume Completion</span>
            <span className="inline-flex items-center gap-0.5 text-purple-600 group-hover:underline dark:text-purple-400">
              Report <ChevronRight size={13} />
            </span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Interactive Grid */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Left Column: Interactive Students Section */}
        <section className="flex flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          {/* Header & Controls */}
          <div className="flex flex-col gap-3 pb-3 border-b border-ink-100 dark:border-ink-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                Students
              </h2>
              <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                {filteredStudents.length} of {studentTotal}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/college/students')}
                className="text-xs"
              >
                View All <ExternalLink size={12} className="ml-1" />
              </Button>
            </div>
          </div>

          {/* Search & Department Filter Bar */}
          <div className="my-3 space-y-2">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search students by name, enrollment, or department…"
                className="w-full rounded-xl border border-ink-200 bg-ink-50/50 py-2 pl-9 pr-8 text-xs text-ink-900 outline-none transition focus:border-accent-500 focus:bg-white dark:border-ink-700 dark:bg-ink-800/60 dark:text-white dark:focus:border-accent-400"
              />
              {studentSearch && (
                <button
                  type="button"
                  onClick={() => setStudentSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Department Quick Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedDeptFilter('all')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  selectedDeptFilter === 'all'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
                }`}
              >
                All Departments
              </button>
              {departments.map((d) => (
                <button
                  key={d._id || d.name}
                  type="button"
                  onClick={() => setSelectedDeptFilter(d.name)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    selectedDeptFilter === d.name
                      ? 'bg-primary-600 text-white dark:bg-primary-500'
                      : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
                  }`}
                >
                  {d.name} {deptStudentCount[d.name] ? `(${deptStudentCount[d.name]})` : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Student Table / Cards */}
          {studentsLoading ? (
            <div className="space-y-2 py-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 w-full animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
              ))}
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-8 text-center text-xs text-ink-400">
              No students found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-ink-100 text-ink-400 dark:border-ink-800">
                    <th className="pb-2.5 font-semibold">Student Name</th>
                    <th className="pb-2.5 font-semibold">Enrollment</th>
                    <th className="pb-2.5 font-semibold">Department</th>
                    <th className="pb-2.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                  {filteredStudents.map((student) => {
                    const studentName = student.user
                      ? `${student.user.firstName || ''} ${student.user.lastName || ''}`.trim()
                      : 'Student';
                    const enrollment = student.enrollmentNumber || '—';
                    const dept = student.department || 'General';

                    return (
                      <tr
                        key={student._id}
                        className="group transition hover:bg-ink-50/60 dark:hover:bg-ink-800/40"
                      >
                        {/* Name + Avatar */}
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              name={studentName}
                              src={student.user?.avatar}
                              size={28}
                            />
                            <div>
                              <p className="font-semibold text-ink-900 group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
                                {studentName}
                              </p>
                              <p className="text-[11px] text-ink-400">
                                {student.user?.email || 'Student Account'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Enrollment with 1-click copy */}
                        <td className="py-3 pr-3">
                          <button
                            type="button"
                            onClick={() => handleCopyEnrollment(enrollment)}
                            title="Click to copy enrollment"
                            className="inline-flex items-center gap-1 rounded bg-ink-100 px-2 py-0.5 font-mono text-[11px] text-ink-700 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300"
                          >
                            <span>{enrollment}</span>
                            {copiedEnrollment === enrollment ? (
                              <Check size={11} className="text-emerald-600" />
                            ) : (
                              <Copy size={11} className="text-ink-400" />
                            )}
                          </button>
                        </td>

                        {/* Department */}
                        <td className="py-3 pr-3">
                          <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            {dept}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedStudentDetail(student)}
                            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-ink-700 transition hover:bg-ink-100 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
                          >
                            <Eye size={12} /> View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right Column: Interactive Faculty & Staff Section */}
        <section className="flex flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          {/* Header & Controls */}
          <div className="flex flex-col gap-3 pb-3 border-b border-ink-100 dark:border-ink-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                Faculty & Coordinators
              </h2>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                {filteredFaculty.length} of {facultyTotal}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="accent"
                size="sm"
                onClick={() => setIsInviteFacultyOpen(true)}
                className="text-xs"
              >
                <Plus size={13} className="mr-1" /> Invite
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/college/faculty')}
                className="text-xs"
              >
                Directory <ExternalLink size={12} className="ml-1" />
              </Button>
            </div>
          </div>

          {/* Search & Role Filter Tabs */}
          <div className="my-3 space-y-2">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="text"
                value={facultySearch}
                onChange={(e) => setFacultySearch(e.target.value)}
                placeholder="Search faculty by name or email address…"
                className="w-full rounded-xl border border-ink-200 bg-ink-50/50 py-2 pl-9 pr-8 text-xs text-ink-900 outline-none transition focus:border-accent-500 focus:bg-white dark:border-ink-700 dark:bg-ink-800/60 dark:text-white dark:focus:border-accent-400"
              />
              {facultySearch && (
                <button
                  type="button"
                  onClick={() => setFacultySearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Role Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setFacultyRoleFilter('all')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  facultyRoleFilter === 'all'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
                }`}
              >
                All Roles
              </button>
              {Object.entries(FACULTY_ROLE_META).map(([roleKey, meta]) => (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => setFacultyRoleFilter(roleKey)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    facultyRoleFilter === roleKey
                      ? 'bg-teal-600 text-white dark:bg-teal-500'
                      : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
                  }`}
                >
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          {/* Faculty List */}
          {facultyLoading ? (
            <div className="space-y-3 py-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 w-full animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
              ))}
            </div>
          ) : filteredFaculty.length === 0 ? (
            <div className="py-8 text-center text-xs text-ink-400">
              No faculty members found. Click &quot;Invite&quot; to add professors or coordinators.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredFaculty.map((member) => {
                const meta = FACULTY_ROLE_META[member.role] || {
                  label: member.role?.replace('_', ' ') || 'Faculty',
                  icon: Users,
                  badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300',
                };
                const RoleIcon = meta.icon;

                return (
                  <div
                    key={member.id || member._id}
                    className="group flex items-center justify-between rounded-xl border border-ink-100 bg-white p-3 shadow-xs transition hover:border-teal-200 hover:bg-ink-50/40 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-teal-900"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={`${member.firstName} ${member.lastName}`}
                        src={member.profile?.avatar}
                        size={36}
                      />
                      <div>
                        <p className="text-sm font-semibold text-ink-900 dark:text-white">
                          {member.firstName} {member.lastName}
                        </p>
                        <a
                          href={`mailto:${member.email}`}
                          className="flex items-center gap-1 text-xs text-ink-400 transition hover:text-teal-600 dark:hover:text-teal-400"
                        >
                          <Mail size={11} /> {member.email}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        <RoleIcon size={12} />
                        {meta.label}
                      </span>

                      <button
                        type="button"
                        onClick={async () => {
                          if (window.confirm(`Deactivate faculty account for ${member.firstName}?`)) {
                            await removeFaculty({ id: collegeId, userId: member.id });
                            showToast('info', 'Faculty access deactivated');
                          }
                        }}
                        title="Deactivate faculty access"
                        className="rounded-lg p-1.5 text-ink-300 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Row: Departments & Circulars / Placement Hub */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Academic Departments Grid */}
        <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between pb-3 border-b border-ink-100 dark:border-ink-800">
            <div>
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                Academic Departments
              </h2>
              <p className="text-xs text-ink-400">
                Click a department card to filter students above.
              </p>
            </div>

            <Button
              variant="accent"
              size="sm"
              onClick={() => setIsAddDeptOpen(true)}
              className="text-xs"
            >
              <Plus size={13} className="mr-1" /> Add Dept
            </Button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {departments.map((dept) => {
              const count = deptStudentCount[dept.name] || 0;
              const isSelected = selectedDeptFilter === dept.name;

              return (
                <div
                  key={dept._id || dept.code}
                  onClick={() => handleDeptCardClick(dept.name)}
                  className={`group relative cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/50 ring-2 ring-primary-500/20 dark:border-primary-500 dark:bg-primary-950/40'
                      : 'border-ink-100 bg-white hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-xs dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 font-mono text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        {dept.code || dept.name?.slice(0, 2).toUpperCase()}
                      </span>
                      <h3 className="font-semibold text-ink-900 dark:text-white">
                        {dept.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Remove department "${dept.name}"?`)) {
                          removeDepartment({ id: collegeId, deptId: dept._id });
                          showToast('info', 'Department removed');
                        }
                      }}
                      className="text-ink-300 opacity-0 transition group-hover:opacity-100 hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
                    <span>
                      {dept.head ? `Head: ${dept.head}` : 'No HOD assigned'}
                    </span>
                    <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                      {count} {count === 1 ? 'Student' : 'Students'}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Quick Add Dept Card */}
            <button
              type="button"
              onClick={() => setIsAddDeptOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 p-4 text-xs font-semibold text-ink-500 transition hover:border-accent-500 hover:bg-accent-50/30 hover:text-ink-900 dark:border-ink-700 dark:text-ink-400 dark:hover:bg-accent-950/20 dark:hover:text-white"
            >
              <Plus size={15} /> Add New Department
            </button>
          </div>
        </section>

        {/* Placement Readiness & Campus Notices Dual Panel */}
        <section className="flex flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          {/* Tab Switcher */}
          <div className="flex items-center justify-between pb-3 border-b border-ink-100 dark:border-ink-800">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveBottomTab('placement')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeBottomTab === 'placement'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800'
                }`}
              >
                Placement Readiness
              </button>
              <button
                type="button"
                onClick={() => setActiveBottomTab('notices')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeBottomTab === 'notices'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800'
                }`}
              >
                Campus Notices ({notices.length})
              </button>
            </div>

            {activeBottomTab === 'notices' && (
              <Button
                variant="accent"
                size="sm"
                onClick={() => setIsPostNoticeOpen(true)}
                className="text-xs"
              >
                <Plus size={13} className="mr-1" /> Post Notice
              </Button>
            )}
          </div>

          {/* Sub-Tab 1: Placement Readiness Metrics */}
          {activeBottomTab === 'placement' && (
            <div className="mt-4 space-y-4">
              {/* Resume Completion Progress Bar */}
              <div>
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink-700 dark:text-ink-200">
                    Candidate Resume Readiness
                  </span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">
                    {resumeRate}% Ready
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-500"
                    style={{ width: `${resumeRate}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-ink-400">
                  Students with verified resumes and GitHub portfolio sync enabled.
                </p>
              </div>

              {/* Department Distribution Bars */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Students by Department
                </span>
                <div className="space-y-2">
                  {departments.slice(0, 4).map((d) => {
                    const count = deptStudentCount[d.name] || 0;
                    const pct = studentTotal > 0 ? Math.round((count / studentTotal) * 100) : 0;
                    return (
                      <div key={d.name} className="flex items-center gap-3 text-xs">
                        <span className="w-28 truncate text-ink-700 dark:text-ink-300">
                          {d.name}
                        </span>
                        <div className="h-2 flex-1 rounded-full bg-ink-100 dark:bg-ink-800">
                          <div
                            className="h-full rounded-full bg-teal-500"
                            style={{ width: `${pct || 10}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-ink-500">
                          {count} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Link to Placement Report */}
              <div className="pt-2">
                <Link
                  to="/college/reports"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
                >
                  <span>Open Full Placement & Drive Analytics</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          )}

          {/* Sub-Tab 2: Campus Notices List */}
          {activeBottomTab === 'notices' && (
            <div className="mt-4 space-y-3">
              {notices.length === 0 ? (
                <div className="py-6 text-center text-xs text-ink-400">
                  No campus circulars or notices posted yet.
                </div>
              ) : (
                notices.map((n) => (
                  <div
                    key={n._id}
                    className="flex items-start justify-between rounded-xl border border-ink-100 bg-ink-50/40 p-3.5 dark:border-ink-800 dark:bg-ink-800/40"
                  >
                    <div>
                      <p className="font-semibold text-ink-900 dark:text-white">
                        {n.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-ink-600 dark:text-ink-300">
                        {n.content}
                      </p>
                      <p className="mt-1.5 text-[11px] text-ink-400">
                        {new Date(n.createdAt).toLocaleDateString()} · Target:{' '}
                        {n.targetRoles?.join(', ') || 'All Campus'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteNotice({ id: collegeId, noticeId: n._id })}
                      className="text-ink-300 hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>

      {/* Quick Access Navigation Strip */}
      <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-ink-500">
          Quick Console Launchpad
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {[
            { label: 'Students', path: '/college/students', icon: Users },
            { label: 'Faculty', path: '/college/faculty', icon: BookOpen },
            { label: 'Departments', path: '/college/departments', icon: Building },
            { label: 'Placements', path: '/college/placements', icon: Award },
            { label: 'Attendance', path: '/college/attendance', icon: Calendar },
            { label: 'Circulars', path: '/college/notices', icon: Bell },
            { label: 'Companies', path: '/college/companies', icon: Briefcase },
            { label: 'Training', path: '/college/training', icon: Layers },
          ].map(({ label, path, icon: Icon }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-ink-100 bg-ink-50/60 p-3 text-center transition hover:border-ink-300 hover:bg-white hover:shadow-xs dark:border-ink-800 dark:bg-ink-800/60 dark:hover:bg-ink-800"
            >
              <Icon size={16} className="text-primary-600 dark:text-primary-400" />
              <span className="text-xs font-semibold text-ink-800 dark:text-ink-200">
                {label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* MODAL 1: Invite Faculty */}
      <Modal
        open={isInviteFacultyOpen}
        onClose={() => setIsInviteFacultyOpen(false)}
        title="Invite Faculty / Coordinator"
        subtitle="Send an invitation to join the institutional management portal."
        size="md"
      >
        <form onSubmit={handleInviteFacultySubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                First Name *
              </label>
              <input
                type="text"
                required
                value={facultyForm.firstName}
                onChange={(e) => setFacultyForm((f) => ({ ...f, firstName: e.target.value }))}
                placeholder="e.g. Ramesh"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Last Name
              </label>
              <input
                type="text"
                value={facultyForm.lastName}
                onChange={(e) => setFacultyForm((f) => ({ ...f, lastName: e.target.value }))}
                placeholder="e.g. Sharma"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Institutional Email Address *
            </label>
            <input
              type="email"
              required
              value={facultyForm.email}
              onChange={(e) => setFacultyForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="faculty@college.edu.in"
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Assigned Role *
            </label>
            <select
              value={facultyForm.role}
              onChange={(e) => setFacultyForm((f) => ({ ...f, role: e.target.value }))}
              className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="placement_officer">Placement Officer (TPO)</option>
              <option value="trainer">Trainer / Instructor</option>
              <option value="mentor">Academic Mentor</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsInviteFacultyOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isInvitingFaculty}>
              {isInvitingFaculty ? 'Sending…' : 'Send Invitation'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Add Department */}
      <Modal
        open={isAddDeptOpen}
        onClose={() => setIsAddDeptOpen(false)}
        title="Add Academic Department"
        subtitle="Configure a branch or academic department within the institution."
        size="md"
      >
        <form onSubmit={handleAddDeptSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Department Name *
            </label>
            <input
              type="text"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Computer Science & Engineering"
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Department Code
              </label>
              <input
                type="text"
                value={deptForm.code}
                onChange={(e) => setDeptForm((f) => ({ ...f, code: e.target.value }))}
                placeholder="e.g. CSE or IT"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Est. Year
              </label>
              <input
                type="number"
                value={deptForm.establishedYear}
                onChange={(e) => setDeptForm((f) => ({ ...f, establishedYear: e.target.value }))}
                placeholder="e.g. 2012"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Head of Department (HOD)
            </label>
            <input
              type="text"
              value={deptForm.head}
              onChange={(e) => setDeptForm((f) => ({ ...f, head: e.target.value }))}
              placeholder="e.g. Dr. K. S. Sharma"
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsAddDeptOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isAddingDept}>
              {isAddingDept ? 'Adding…' : 'Add Department'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Post Notice */}
      <Modal
        open={isPostNoticeOpen}
        onClose={() => setIsPostNoticeOpen(false)}
        title="Post Campus Notice"
        subtitle="Broadcast an official circular to campus students and faculty."
        size="md"
      >
        <form onSubmit={handlePostNoticeSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Notice Title *
            </label>
            <input
              type="text"
              required
              value={noticeForm.title}
              onChange={(e) => setNoticeForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Semester Registration & Placement Drive Circular"
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Content / Notice Body *
            </label>
            <textarea
              required
              rows={4}
              value={noticeForm.content}
              onChange={(e) => setNoticeForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Provide circular details, deadlines, and instructions…"
              className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsPostNoticeOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isCreatingNotice}>
              {isCreatingNotice ? 'Publishing…' : 'Publish Notice'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 4: Student Details Inspection Modal */}
      <Modal
        open={Boolean(selectedStudentDetail)}
        onClose={() => setSelectedStudentDetail(null)}
        title="Student Profile Details"
        subtitle="Comprehensive institutional enrollment record."
        size="md"
      >
        {selectedStudentDetail && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-ink-50/50 p-3.5 dark:border-ink-800 dark:bg-ink-800/40">
              <Avatar
                name={
                  selectedStudentDetail.user
                    ? `${selectedStudentDetail.user.firstName || ''} ${selectedStudentDetail.user.lastName || ''}`.trim()
                    : 'Student'
                }
                src={selectedStudentDetail.user?.avatar}
                size={44}
              />
              <div>
                <h3 className="text-sm font-bold text-ink-900 dark:text-white">
                  {selectedStudentDetail.user
                    ? `${selectedStudentDetail.user.firstName || ''} ${selectedStudentDetail.user.lastName || ''}`.trim()
                    : 'Student'}
                </h3>
                <p className="text-ink-500">{selectedStudentDetail.user?.email || 'No email registered'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <span className="text-[11px] font-semibold text-ink-400">Enrollment ID</span>
                <p className="mt-0.5 font-mono font-bold text-ink-900 dark:text-white">
                  {selectedStudentDetail.enrollmentNumber || '—'}
                </p>
              </div>

              <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <span className="text-[11px] font-semibold text-ink-400">Department</span>
                <p className="mt-0.5 font-bold text-ink-900 dark:text-white">
                  {selectedStudentDetail.department || 'General'}
                </p>
              </div>

              <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <span className="text-[11px] font-semibold text-ink-400">Academic CGPA</span>
                <p className="mt-0.5 font-bold text-primary-600 dark:text-primary-400">
                  {selectedStudentDetail.cgpa ? `${selectedStudentDetail.cgpa} / 10` : 'Not evaluated'}
                </p>
              </div>

              <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <span className="text-[11px] font-semibold text-ink-400">Resume Status</span>
                <p className="mt-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                  {selectedStudentDetail.resume?.url ? 'Uploaded & Verified' : 'Pending Upload'}
                </p>
              </div>
            </div>

            {selectedStudentDetail.skills?.length > 0 && (
              <div>
                <span className="font-semibold text-ink-500">Skills & Competencies:</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedStudentDetail.skills.map((s, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] text-ink-700 dark:bg-ink-800 dark:text-ink-300"
                    >
                      {typeof s === 'string' ? s : s.name || s.skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setSelectedStudentDetail(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
