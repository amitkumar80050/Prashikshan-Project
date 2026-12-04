import { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Edit3,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetCollegeQuery,
  useAddDepartmentMutation,
  useUpdateDepartmentMutation,
  useRemoveDepartmentMutation,
} from './collegeApi';
import Button from '../../components/Button';
import DepartmentForm from '../../components/college/DepartmentForm';
import { SkeletonTable } from '../../components/ui/Skeleton';
import Toast from '../../components/ui/Toast';

export default function DepartmentsPage() {
  const { user } = useAuth();
  const collegeId = user?.college;

  const { data, isLoading } = useGetCollegeQuery(collegeId, { skip: !collegeId });
  const [addDepartment, { isLoading: adding }] = useAddDepartmentMutation();
  const [updateDepartment, { isLoading: updating }] = useUpdateDepartmentMutation();
  const [removeDepartment] = useRemoveDepartmentMutation();

  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const departments = data?.data?.departments || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        (d.name || '').toLowerCase().includes(q) ||
        (d.code || '').toLowerCase().includes(q) ||
        (d.head || d.hodName || '').toLowerCase().includes(q)
    );
  }, [departments, search]);

  if (!collegeId) return <p className="text-sm text-ink-400">No college linked to your account yet.</p>;
  if (isLoading) return <SkeletonTable rows={4} cols={3} />;

  const openCreate = () => {
    setEditingDept(null);
    setDrawerOpen(true);
  };

  const openEdit = (dept) => {
    setEditingDept(dept);
    setDrawerOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      if (editingDept?._id) {
        await updateDepartment({
          id: collegeId,
          deptId: editingDept._id,
          ...payload,
          head: payload.hodName,
        }).unwrap();
        setToastMsg({ type: 'success', message: `${payload.name} updated` });
      } else {
        await addDepartment({
          id: collegeId,
          ...payload,
          head: payload.hodName,
        }).unwrap();
        setToastMsg({ type: 'success', message: `${payload.name} added` });
      }
      setDrawerOpen(false);
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not save department' });
    }
  };

  const handleDelete = async (dept) => {
    try {
      await removeDepartment({ id: collegeId, deptId: dept._id }).unwrap();
      setToastMsg({ type: 'success', message: `Removed ${dept.name}` });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not remove department' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-indigo-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-indigo-950/20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
            Institution Setup
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Academic Departments
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Configure academic departments, unique department codes, HODs, seat capacities, and degree programs.
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={openCreate}>
          Add Department
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Total Departments</p>
          <p className="mt-1 text-2xl font-bold text-ink-900 dark:text-white">{departments.length}</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Assigned HODs</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
            {departments.filter((d) => d.head || d.hodName).length}
          </p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Total Seat Capacity</p>
          <p className="mt-1 text-2xl font-bold text-teal-600">
            {departments.reduce((sum, d) => sum + (Number(d.seatCapacity) || 0), 0) || '—'}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search department, code, or HOD…"
          className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
        />
      </div>

      {/* Department Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
          <Building2 size={30} className="mx-auto text-ink-400" />
          <p className="mt-2 text-sm font-semibold text-ink-800 dark:text-ink-200">
            No departments added yet
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Click &ldquo;Add Department&rdquo; to configure CSE, ECE, Mechanical, or Management cohorts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <article
              key={d._id}
              className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
                      <Building2 size={18} />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-ink-900 dark:text-white">{d.name}</h2>
                      {d.code && (
                        <span className="inline-block rounded bg-ink-100 px-2 py-0.5 text-[10px] font-mono font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                          {d.code}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(d)}
                      aria-label={`Edit ${d.name}`}
                      className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-primary-600 dark:hover:bg-ink-800"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(d)}
                      aria-label={`Remove ${d.name}`}
                      className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-ink-600 dark:text-ink-300">
                  <p className="flex items-center gap-1.5">
                    <UserCheck size={13} className="text-primary-600" />
                    <span>HOD: {d.head || d.hodName || 'Unassigned'}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <GraduationCap size={13} className="text-teal-600" />
                    <span>Capacity: {d.seatCapacity ? `${d.seatCapacity} seats` : 'Not set'}</span>
                  </p>
                  {d.establishedYear && (
                    <p className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-ink-400" />
                      <span>Est. {d.establishedYear}</span>
                    </p>
                  )}
                </div>

                {(d.courses || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-ink-100 pt-3 dark:border-ink-800">
                    {d.courses.map((c) => (
                      <span key={c} className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-5 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="text-base font-semibold text-ink-900 dark:text-white">
                {editingDept ? `Edit ${editingDept.name}` : 'Add Department'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-lg p-1 text-ink-400 hover:bg-ink-100">
                <X size={18} />
              </button>
            </div>
            <DepartmentForm
              initialValues={
                editingDept
                  ? {
                      name: editingDept.name,
                      code: editingDept.code,
                      hodName: editingDept.head || editingDept.hodName || '',
                      seatCapacity: editingDept.seatCapacity || '',
                      courses: editingDept.courses || [],
                    }
                  : {}
              }
              onSubmit={handleSave}
              onCancel={() => setDrawerOpen(false)}
              isSubmitting={adding || updating}
            />
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}
    </div>
  );
}
