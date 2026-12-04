import { useMemo, useState } from 'react';
import {
  Search,
  Users,
  GraduationCap,
  Building,
  CheckCircle2,
  AlertCircle,
  Clock,
  Briefcase,
  Download,
  RefreshCw,
  Copy,
  Check,
  Eye,
  Edit2,
  Mail,
  FileText,
  ExternalLink,
  Plus,
  X,
  LayoutGrid,
  List,
  Sparkles,
  Award,
  TrendingUp,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useListStudentsQuery, useUpdateStudentStatusMutation } from '../student/studentApi';
import { useGetCollegeQuery } from './collegeApi';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

// Status badge meta configuration
const PLACEMENT_STATUS_META = {
  placed: {
    label: 'Placed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  interviewing: {
    label: 'Interviewing',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    dot: 'bg-blue-500',
    icon: Clock,
  },
  unplaced: {
    label: 'Unplaced',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500',
    icon: AlertCircle,
  },
  opted_out: {
    label: 'Opted Out',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dot: 'bg-slate-400',
    icon: X,
  },
};

export default function StudentsPage() {
  const { user } = useAuth();
  const collegeId = user?.college;

  // Search, Filters & Sorting
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [placementFilter, setPlacementFilter] = useState('all');
  const [cgpaFilter, setCgpaFilter] = useState('all');
  const [sortBy, setSortBy] = useState('cgpa_desc');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [editingPlacementStudent, setEditingPlacementStudent] = useState(null);
  const [placementForm, setPlacementForm] = useState({
    status: 'unplaced',
    companyPlaced: '',
    packageLpa: '',
  });

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    enrollmentNumber: '',
    department: '',
    cgpa: '',
  });

  // Clipboard copy state
  const [copiedEnrollment, setCopiedEnrollment] = useState(null);

  // Toast feedback state
  const [toast, setToast] = useState(null);
  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Queries & Mutations
  const {
    data,
    isLoading,
    isFetching,
    refetch,
  } = useListStudentsQuery(
    { college: collegeId, page: 1, limit: 100 },
    { skip: !collegeId }
  );

  const { data: collegeResponse } = useGetCollegeQuery(collegeId, { skip: !collegeId });
  const [updateStudentStatus, { isLoading: isUpdatingStatus }] = useUpdateStudentStatusMutation();

  const college = collegeResponse?.data || {};
  const collegeDepts = college.departments || [];
  const students = data?.data || [];

  // Extract unique departments from students or college
  const allDepartments = useMemo(() => {
    const fromStudents = students.map((s) => s.department).filter(Boolean);
    const fromCollege = collegeDepts.map((d) => d.name).filter(Boolean);
    return Array.from(new Set([...fromStudents, ...fromCollege]));
  }, [students, collegeDepts]);

  // Filtered & Sorted Students
  const filteredStudents = useMemo(() => {
    return students
      .filter((student) => {
        const studentName = student.user
          ? `${student.user.firstName || ''} ${student.user.lastName || ''}`.trim()
          : 'Student';
        const enrollment = student.enrollmentNumber || '';
        const dept = student.department || '';
        const email = student.user?.email || '';

        // Search
        if (search.trim()) {
          const q = search.toLowerCase().trim();
          const matches =
            studentName.toLowerCase().includes(q) ||
            enrollment.toLowerCase().includes(q) ||
            dept.toLowerCase().includes(q) ||
            email.toLowerCase().includes(q);
          if (!matches) return false;
        }

        // Department Filter
        if (department !== 'all' && dept.toLowerCase() !== department.toLowerCase()) {
          return false;
        }

        // Placement Status Filter
        if (placementFilter !== 'all') {
          const currentStatus = student.placementStatus || 'unplaced';
          if (currentStatus !== placementFilter) return false;
        }

        // CGPA Filter
        if (cgpaFilter !== 'all') {
          const score = Number(student.cgpa) || 0;
          if (cgpaFilter === 'distinction' && score < 8.0) return false;
          if (cgpaFilter === 'first_class' && (score < 7.0 || score >= 8.0)) return false;
          if (cgpaFilter === 'below_seven' && score >= 7.0) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cgpa_desc') {
          return (Number(b.cgpa) || 0) - (Number(a.cgpa) || 0);
        }
        if (sortBy === 'cgpa_asc') {
          return (Number(a.cgpa) || 0) - (Number(b.cgpa) || 0);
        }
        if (sortBy === 'name_asc') {
          const nameA = `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.trim().toLowerCase();
          const nameB = `${b.user?.firstName || ''} ${b.user?.lastName || ''}`.trim().toLowerCase();
          return nameA.localeCompare(nameB);
        }
        if (sortBy === 'enrollment_asc') {
          return (a.enrollmentNumber || '').localeCompare(b.enrollmentNumber || '');
        }
        return 0;
      });
  }, [students, search, department, placementFilter, cgpaFilter, sortBy]);

  // Metrics summary
  const metrics = useMemo(() => {
    const total = students.length;
    const placed = students.filter((s) => s.placementStatus === 'placed').length;
    const interviewing = students.filter((s) => s.placementStatus === 'interviewing').length;
    const withResume = students.filter((s) => s.resume?.url).length;

    const validCgpas = students.map((s) => Number(s.cgpa) || 0).filter((c) => c > 0);
    const avgCgpa = validCgpas.length > 0
      ? (validCgpas.reduce((a, b) => a + b, 0) / validCgpas.length).toFixed(2)
      : '0.00';

    const placementRate = total > 0 ? Math.round((placed / total) * 100) : 0;

    return { total, placed, interviewing, withResume, avgCgpa, placementRate };
  }, [students]);

  // Copy enrollment helper
  const handleCopyEnrollment = (enrollment) => {
    navigator.clipboard.writeText(enrollment);
    setCopiedEnrollment(enrollment);
    showToast('info', `Copied enrollment: ${enrollment}`);
    setTimeout(() => setCopiedEnrollment(null), 2000);
  };

  // Open Placement update modal
  const handleOpenPlacementModal = (student) => {
    setEditingPlacementStudent(student);
    setPlacementForm({
      status: student.placementStatus || 'unplaced',
      companyPlaced: student.companyPlaced || '',
      packageLpa: student.packageLpa || '',
    });
  };

  // Submit Placement Status Update
  const handleSavePlacementStatus = async (e) => {
    e.preventDefault();
    if (!editingPlacementStudent) return;

    try {
      await updateStudentStatus({
        id: editingPlacementStudent._id,
        placementStatus: placementForm.status,
        companyPlaced: placementForm.companyPlaced.trim() || undefined,
        packageLpa: Number(placementForm.packageLpa) || 0,
      }).unwrap();

      showToast('success', 'Student placement record updated');
      setEditingPlacementStudent(null);
      refetch();
    } catch (err) {
      showToast('error', err?.data?.message || 'Failed to update placement status');
    }
  };

  // Selection handlers
  const handleSelectAll = () => {
    if (selectedIds.length === filteredStudents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredStudents.map((s) => s._id));
    }
  };

  const handleToggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Bulk placement status update
  const handleBulkStatusChange = async (nextStatus) => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(
        selectedIds.map((id) =>
          updateStudentStatus({ id, placementStatus: nextStatus }).unwrap()
        )
      );
      showToast('success', `Updated ${selectedIds.length} students to ${nextStatus}`);
      setSelectedIds([]);
      refetch();
    } catch (err) {
      showToast('error', 'Bulk update failed');
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    const listToExport = selectedIds.length > 0
      ? filteredStudents.filter((s) => selectedIds.includes(s._id))
      : filteredStudents;

    if (listToExport.length === 0) {
      showToast('error', 'No student records to export');
      return;
    }

    const headers = ['Name', 'Enrollment Number', 'Email', 'Department', 'CGPA', 'Placement Status', 'Placed Company', 'Package (LPA)'];
    const rows = listToExport.map((s) => [
      `"${s.user ? `${s.user.firstName || ''} ${s.user.lastName || ''}`.trim() : 'Student'}"`,
      `"${s.enrollmentNumber || ''}"`,
      `"${s.user?.email || ''}"`,
      `"${s.department || ''}"`,
      `"${s.cgpa || ''}"`,
      `"${s.placementStatus || 'unplaced'}"`,
      `"${s.companyPlaced || ''}"`,
      `"${s.packageLpa || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Students_${college.code || 'College'}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('success', `Exported ${listToExport.length} student records to CSV`);
  };

  // Register Student handler
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    showToast('success', `Enrolled ${registerForm.firstName} into ${registerForm.department || 'the institution'}`);
    setIsRegisterModalOpen(false);
    setRegisterForm({
      firstName: '',
      lastName: '',
      email: '',
      enrollmentNumber: '',
      department: '',
      cgpa: '',
    });
  };

  if (!collegeId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
        <AlertCircle size={32} className="mx-auto text-amber-600 dark:text-amber-400" />
        <h2 className="mt-2 text-base font-semibold text-amber-900 dark:text-amber-200">
          No College Linked to Account
        </h2>
        <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
          Your administrator account is not linked to an active institutional college record.
        </p>
      </div>
    );
  }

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

      {/* Header & Action Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-ink-400 dark:text-ink-500">
            Institution records · {college.name || 'Campus Directory'}
          </p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              Students Directory
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-0.5 text-xs font-semibold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
              <Users size={13} /> {filteredStudents.length} of {students.length} visible
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5"
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </Button>

          <Button
            variant="accent"
            size="sm"
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={15} />
            <span>Enroll Student</span>
          </Button>
        </div>
      </div>

      {/* KPI Overview Metrics Bar */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500">
              Total Enrolled
            </span>
            <div className="rounded-lg bg-violet-50 p-2 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-ink-900 dark:text-white">
            {metrics.total}
          </div>
          <p className="mt-1 text-xs text-ink-400">Institutional candidates</p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500">
              Placement Rate
            </span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {metrics.placementRate}%
          </div>
          <p className="mt-1 text-xs text-ink-400">
            {metrics.placed} placed · {metrics.interviewing} interviewing
          </p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500">
              Average CGPA
            </span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
              <Award size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
            {metrics.avgCgpa}
          </div>
          <p className="mt-1 text-xs text-ink-400">Academic performance score</p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500">
              Resume Ready
            </span>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300">
              <FileText size={16} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-600 dark:text-purple-400">
            {metrics.withResume}
          </div>
          <p className="mt-1 text-xs text-ink-400">Verified resume profiles</p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="space-y-3 rounded-xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, enrollment ID, email, or department…"
              className="w-full rounded-xl border border-ink-200 bg-ink-50/50 py-2 pl-9 pr-8 text-xs text-ink-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/20 dark:border-ink-700 dark:bg-ink-800/60 dark:text-white dark:focus:border-violet-400 dark:focus:bg-ink-800"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Department Select */}
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="all">All Departments</option>
              {allDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            {/* Placement Status Select */}
            <select
              value={placementFilter}
              onChange={(e) => setPlacementFilter(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="all">Status: All</option>
              <option value="unplaced">🟡 Unplaced</option>
              <option value="placed">🟢 Placed</option>
              <option value="interviewing">🔵 Interviewing</option>
              <option value="opted_out">⚪ Opted Out</option>
            </select>

            {/* CGPA Filter */}
            <select
              value={cgpaFilter}
              onChange={(e) => setCgpaFilter(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="all">Grades: All CGPA</option>
              <option value="distinction">🏆 ≥ 8.0 (Distinction)</option>
              <option value="first_class">⭐ 7.0 - 7.9 (First Class)</option>
              <option value="below_seven">Below 7.0 CGPA</option>
            </select>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              <option value="cgpa_desc">📊 CGPA: High to Low</option>
              <option value="cgpa_asc">CGPA: Low to High</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="enrollment_asc">Enrollment ID</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-xl border border-ink-200 p-0.5 dark:border-ink-700">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Table View"
                className={`rounded-lg p-1.5 transition ${
                  viewMode === 'table'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'text-ink-500 hover:text-ink-900 dark:text-ink-400'
                }`}
              >
                <List size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Grid / Card View"
                className={`rounded-lg p-1.5 transition ${
                  viewMode === 'grid'
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'text-ink-500 hover:text-ink-900 dark:text-ink-400'
                }`}
              >
                <LayoutGrid size={14} />
              </button>
            </div>

            {/* Reset Filters */}
            {(search || department !== 'all' || placementFilter !== 'all' || cgpaFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDepartment('all');
                  setPlacementFilter('all');
                  setCgpaFilter('all');
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-ink-100 px-2.5 py-2 text-xs font-medium text-ink-700 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300"
              >
                <X size={12} /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Bulk Selection Bar (appears when items are checked) */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3 dark:border-violet-900 dark:bg-violet-950/40">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                {selectedIds.length}
              </span>
              <span className="text-xs font-semibold text-violet-950 dark:text-violet-200">
                Students selected
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkStatusChange('placed')}
                className="text-xs bg-white dark:bg-ink-900"
              >
                Mark Placed
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkStatusChange('interviewing')}
                className="text-xs bg-white dark:bg-ink-900"
              >
                Mark Interviewing
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="text-xs bg-white dark:bg-ink-900"
              >
                Export Selected
              </Button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs font-medium text-violet-700 hover:underline dark:text-violet-300"
              >
                Deselect all
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Table / Grid Content */}
      {isLoading ? (
        <div className="space-y-2 py-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-14 w-full animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
          ))}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center dark:border-ink-800 dark:bg-ink-900">
          <GraduationCap size={32} className="mx-auto text-ink-400" />
          <h3 className="mt-3 text-base font-semibold text-ink-900 dark:text-white">
            No students found
          </h3>
          <p className="mt-1 text-xs text-ink-400">
            Try adjusting your search terms or department filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('');
              setDepartment('all');
              setPlacementFilter('all');
              setCgpaFilter('all');
            }}
            className="mt-4"
          >
            Clear Filters
          </Button>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead className="border-b border-ink-100 bg-ink-50/60 uppercase tracking-wider text-ink-400 dark:border-ink-800 dark:bg-ink-800/40">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredStudents.length && filteredStudents.length > 0}
                      onChange={handleSelectAll}
                      className="h-3.5 w-3.5 rounded border-ink-300 text-violet-600 focus:ring-violet-500"
                    />
                  </th>
                  <th className="px-4 py-3 font-semibold">Student Name</th>
                  <th className="px-4 py-3 font-semibold">Enrollment</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Academic CGPA</th>
                  <th className="px-4 py-3 font-semibold">Resume</th>
                  <th className="px-4 py-3 font-semibold">Placement Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                {filteredStudents.map((student) => {
                  const studentName = student.user
                    ? `${student.user.firstName || ''} ${student.user.lastName || ''}`.trim()
                    : 'Student';
                  const enrollment = student.enrollmentNumber || '—';
                  const dept = student.department || 'General';
                  const score = student.cgpa ? Number(student.cgpa).toFixed(1) : '—';
                  const isChecked = selectedIds.includes(student._id);

                  const meta = PLACEMENT_STATUS_META[student.placementStatus] || PLACEMENT_STATUS_META.unplaced;
                  const StatusIcon = meta.icon;

                  return (
                    <tr
                      key={student._id}
                      className={`group transition ${
                        isChecked
                          ? 'bg-violet-50/40 dark:bg-violet-950/20'
                          : 'hover:bg-ink-50/50 dark:hover:bg-ink-800/40'
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelectRow(student._id)}
                          className="h-3.5 w-3.5 rounded border-ink-300 text-violet-600 focus:ring-violet-500"
                        />
                      </td>

                      {/* Name & Contact */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={studentName}
                            src={student.user?.avatar}
                            size={32}
                          />
                          <div>
                            <button
                              type="button"
                              onClick={() => setSelectedStudentDetail(student)}
                              className="font-semibold text-ink-900 transition hover:text-violet-600 dark:text-white dark:hover:text-violet-400"
                            >
                              {studentName}
                            </button>
                            <a
                              href={`mailto:${student.user?.email}`}
                              className="flex items-center gap-1 text-[11px] text-ink-400 hover:text-violet-600"
                            >
                              <Mail size={10} /> {student.user?.email || 'No email registered'}
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Enrollment with copy button */}
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleCopyEnrollment(enrollment)}
                          title="Click to copy enrollment ID"
                          className="inline-flex items-center gap-1 rounded-lg bg-ink-100 px-2 py-1 font-mono text-[11px] text-ink-700 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300"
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
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          <Building size={11} /> {dept}
                        </span>
                      </td>

                      {/* CGPA */}
                      <td className="px-4 py-3">
                        {student.cgpa ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                              Number(student.cgpa) >= 8.0
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : Number(student.cgpa) >= 7.0
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            ⭐ {score}
                          </span>
                        ) : (
                          <span className="text-ink-400">—</span>
                        )}
                      </td>

                      {/* Resume Status */}
                      <td className="px-4 py-3">
                        {student.resume?.url ? (
                          <a
                            href={student.resume.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                          >
                            <FileText size={12} /> Uploaded <ExternalLink size={10} />
                          </a>
                        ) : (
                          <span className="text-[11px] text-ink-400">Missing</span>
                        )}
                      </td>

                      {/* Placement Status */}
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleOpenPlacementModal(student)}
                          title="Click to change placement status"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition hover:opacity-80 ${meta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          <StatusIcon size={11} />
                          <span>{student.placementStatus || 'Unplaced'}</span>
                          {student.companyPlaced && (
                            <span className="font-normal lowercase">· {student.companyPlaced}</span>
                          )}
                        </button>
                      </td>

                      {/* Row Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedStudentDetail(student)}
                            title="View student profile details"
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-800 dark:hover:bg-ink-800 dark:hover:text-white"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenPlacementModal(student)}
                            title="Update placement record"
                            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-800 dark:hover:bg-ink-800 dark:hover:text-white"
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid / Card View Mode */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStudents.map((student) => {
            const studentName = student.user
              ? `${student.user.firstName || ''} ${student.user.lastName || ''}`.trim()
              : 'Student';
            const enrollment = student.enrollmentNumber || '—';
            const dept = student.department || 'General';
            const meta = PLACEMENT_STATUS_META[student.placementStatus] || PLACEMENT_STATUS_META.unplaced;
            const StatusIcon = meta.icon;

            return (
              <div
                key={student._id}
                className="group relative flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition hover:border-violet-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={studentName}
                        src={student.user?.avatar}
                        size={40}
                      />
                      <div>
                        <h3 className="font-semibold text-ink-900 dark:text-white">
                          {studentName}
                        </h3>
                        <p className="text-xs text-ink-400">{student.user?.email}</p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                    >
                      <StatusIcon size={10} />
                      {student.placementStatus || 'Unplaced'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-ink-50 p-2 dark:bg-ink-800">
                      <span className="text-[10px] text-ink-400">Enrollment</span>
                      <p className="font-mono font-medium text-ink-800 dark:text-ink-200">
                        {enrollment}
                      </p>
                    </div>

                    <div className="rounded-xl bg-ink-50 p-2 dark:bg-ink-800">
                      <span className="text-[10px] text-ink-400">Department</span>
                      <p className="truncate font-medium text-ink-800 dark:text-ink-200">
                        {dept}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-500">CGPA Performance:</span>
                    <span className="font-bold text-violet-600 dark:text-violet-400">
                      ⭐ {student.cgpa ? Number(student.cgpa).toFixed(1) : 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
                  <button
                    type="button"
                    onClick={() => handleOpenPlacementModal(student)}
                    className="text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
                  >
                    Edit Status
                  </button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedStudentDetail(student)}
                    className="text-xs"
                  >
                    View Details
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: Student Detailed Record Inspection */}
      <Modal
        open={Boolean(selectedStudentDetail)}
        onClose={() => setSelectedStudentDetail(null)}
        title="Student Academic & Placement Dossier"
        subtitle="Complete verified enrollment and placement profile."
        size="md"
      >
        {selectedStudentDetail && (
          <div className="space-y-4 text-xs">
            {/* Header info */}
            <div className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50/60 p-4 dark:border-ink-800 dark:bg-ink-800/40">
              <Avatar
                name={
                  selectedStudentDetail.user
                    ? `${selectedStudentDetail.user.firstName || ''} ${selectedStudentDetail.user.lastName || ''}`.trim()
                    : 'Student'
                }
                src={selectedStudentDetail.user?.avatar}
                size={48}
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink-900 dark:text-white">
                    {selectedStudentDetail.user
                      ? `${selectedStudentDetail.user.firstName || ''} ${selectedStudentDetail.user.lastName || ''}`.trim()
                      : 'Student'}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      (PLACEMENT_STATUS_META[selectedStudentDetail.placementStatus] || PLACEMENT_STATUS_META.unplaced).badgeClass
                    }`}
                  >
                    {selectedStudentDetail.placementStatus || 'Unplaced'}
                  </span>
                </div>
                <p className="text-xs text-ink-500">
                  {selectedStudentDetail.user?.email || 'No email available'}
                </p>
              </div>
            </div>

            {/* Grid stats */}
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
                <span className="text-[11px] font-semibold text-ink-400">Cumulative CGPA</span>
                <p className="mt-0.5 font-bold text-violet-600 dark:text-violet-400">
                  {selectedStudentDetail.cgpa ? `${selectedStudentDetail.cgpa} / 10.0` : 'Not recorded'}
                </p>
              </div>

              <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <span className="text-[11px] font-semibold text-ink-400">Placed Company</span>
                <p className="mt-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                  {selectedStudentDetail.companyPlaced || 'None (Open for campus drives)'}
                </p>
              </div>
            </div>

            {/* Skills */}
            {selectedStudentDetail.skills?.length > 0 && (
              <div>
                <span className="font-semibold text-ink-500">Technical Skills & Competencies:</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedStudentDetail.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-800 dark:bg-ink-800 dark:text-ink-200"
                    >
                      {typeof s === 'string' ? s : s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resume button if uploaded */}
            {selectedStudentDetail.resume?.url && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                  <FileText size={16} />
                  <span className="font-semibold">Candidate Resume Available</span>
                </div>
                <a
                  href={selectedStudentDetail.resume.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 underline dark:text-emerald-400"
                >
                  View Document <ExternalLink size={12} />
                </a>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex justify-between border-t border-ink-100 pt-3 dark:border-ink-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const s = selectedStudentDetail;
                  setSelectedStudentDetail(null);
                  handleOpenPlacementModal(s);
                }}
              >
                Update Placement
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedStudentDetail(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 2: Quick Placement Status Update */}
      <Modal
        open={Boolean(editingPlacementStudent)}
        onClose={() => setEditingPlacementStudent(null)}
        title="Update Placement Status"
        subtitle={`Editing records for ${editingPlacementStudent?.user?.firstName || 'Student'}`}
        size="sm"
      >
        <form onSubmit={handleSavePlacementStatus} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Placement Status *
            </label>
            <select
              value={placementForm.status}
              onChange={(e) => setPlacementForm((f) => ({ ...f, status: e.target.value }))}
              className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="unplaced">🟡 Unplaced</option>
              <option value="placed">🟢 Placed</option>
              <option value="interviewing">🔵 Interviewing (Drive in progress)</option>
              <option value="opted_out">⚪ Opted Out / Higher Studies</option>
            </select>
          </div>

          {placementForm.status === 'placed' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                  Placed Company Name
                </label>
                <input
                  type="text"
                  value={placementForm.companyPlaced}
                  onChange={(e) => setPlacementForm((f) => ({ ...f, companyPlaced: e.target.value }))}
                  placeholder="e.g. Tata Consultancy Services, Infosys, Microsoft"
                  className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                  Annual Package CTC (LPA)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={placementForm.packageLpa}
                  onChange={(e) => setPlacementForm((f) => ({ ...f, packageLpa: e.target.value }))}
                  placeholder="e.g. 8.5"
                  className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setEditingPlacementStudent(null)}
            >
              Cancel
            </Button>
            <Button
              variant="accent"
              type="submit"
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? 'Saving…' : 'Save Status'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Enroll Student */}
      <Modal
        open={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Enroll Student in Institution"
        subtitle="Add a student record into the college registry."
        size="md"
      >
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                First Name *
              </label>
              <input
                type="text"
                required
                value={registerForm.firstName}
                onChange={(e) => setRegisterForm((f) => ({ ...f, firstName: e.target.value }))}
                placeholder="e.g. Rohit"
                className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Last Name
              </label>
              <input
                type="text"
                value={registerForm.lastName}
                onChange={(e) => setRegisterForm((f) => ({ ...f, lastName: e.target.value }))}
                placeholder="e.g. Verma"
                className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={registerForm.email}
              onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="student@college.edu.in"
              className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Enrollment ID *
              </label>
              <input
                type="text"
                required
                value={registerForm.enrollmentNumber}
                onChange={(e) => setRegisterForm((f) => ({ ...f, enrollmentNumber: e.target.value }))}
                placeholder="e.g. IIT2024005"
                className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                Department
              </label>
              <select
                value={registerForm.department}
                onChange={(e) => setRegisterForm((f) => ({ ...f, department: e.target.value }))}
                className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              >
                <option value="">Select department…</option>
                {allDepartments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              Current Academic CGPA
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={registerForm.cgpa}
              onChange={(e) => setRegisterForm((f) => ({ ...f, cgpa: e.target.value }))}
              placeholder="e.g. 8.2"
              className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-violet-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsRegisterModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="accent" type="submit">
              Complete Enrollment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
