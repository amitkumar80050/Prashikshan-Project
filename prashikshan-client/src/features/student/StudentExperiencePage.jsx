import { useMemo, useState } from 'react';
import { BriefcaseBusiness, Edit3, Plus, Trash2, X } from 'lucide-react';
import {
  useGetMyStudentProfileQuery,
  useAddExperienceMutation,
  useUpdateExperienceMutation,
  useRemoveExperienceMutation,
} from './studentApi';
import Timeline from '../../components/student/Timeline';
import Button from '../../components/Button';
import { SkeletonText } from '../../components/ui/Skeleton';
import Toast from '../../components/ui/Toast';

const EMPTY_FORM = {
  title: '',
  company: '',
  employmentType: 'internship',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  description: '',
};

const TYPE_LABELS = {
  internship: 'Internship',
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  volunteer: 'Volunteering',
  other: 'Other',
};

export default function StudentExperiencePage() {
  const { data, isLoading, isError, refetch } = useGetMyStudentProfileQuery();
  const [addExperience, { isLoading: isAdding }] = useAddExperienceMutation();
  const [updateExperience, { isLoading: isUpdating }] = useUpdateExperienceMutation();
  const [removeExperience] = useRemoveExperienceMutation();
  const [toastMsg, setToastMsg] = useState(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const experiences = useMemo(() => {
    const list = data?.data?.experience || [];
    return [...list].sort((a, b) => new Date(b.startDate || 0) - new Date(a.startDate || 0));
  }, [data]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      company: item.company || '',
      employmentType: item.employmentType || 'internship',
      location: item.location || '',
      startDate: item.startDate ? item.startDate.slice(0, 10) : '',
      endDate: item.endDate ? item.endDate.slice(0, 10) : '',
      isCurrent: Boolean(item.isCurrent),
      description: item.description || '',
    });
    setFormError('');
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim() || !form.company.trim() || !form.startDate) {
      setFormError('Role title, organization, and start date are required.');
      return;
    }
    if (!form.isCurrent && form.endDate && Date.parse(form.endDate) < Date.parse(form.startDate)) {
      setFormError('End date must be on or after the start date.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      company: form.company.trim(),
      employmentType: form.employmentType,
      location: form.location.trim(),
      startDate: form.startDate,
      endDate: form.isCurrent ? undefined : form.endDate || undefined,
      isCurrent: form.isCurrent,
      description: form.description.trim(),
    };

    try {
      if (editingId) {
        await updateExperience({ experienceId: editingId, ...payload }).unwrap();
        setToastMsg({ type: 'success', message: 'Experience updated' });
      } else {
        await addExperience(payload).unwrap();
        setToastMsg({ type: 'success', message: 'Experience added' });
      }
      setDrawerOpen(false);
    } catch (err) {
      setFormError(err?.data?.message || 'Could not save experience.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await removeExperience(id).unwrap();
      setToastMsg({ type: 'success', message: 'Experience removed' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not remove experience' });
    }
  };

  if (isLoading) return <SkeletonText lines={8} />;
  if (isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 p-4 text-sm text-red-600">
        Could not load experience history.{' '}
        <button type="button" onClick={refetch} className="font-semibold underline">
          Retry
        </button>
      </div>
    );
  }

  const timelineItems = experiences.map((exp) => {
    const startLabel = exp.startDate ? new Date(exp.startDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : '';
    const endLabel = exp.isCurrent
      ? 'Present'
      : exp.endDate
        ? new Date(exp.endDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
        : '';
    return {
      id: exp._id,
      title: exp.title,
      subtitle: `${exp.company} · ${TYPE_LABELS[exp.employmentType] || 'Experience'}`,
      date: endLabel ? `${startLabel} – ${endLabel}` : startLabel,
      description: exp.description,
      meta: exp.location || undefined,
      status: exp.isCurrent ? 'active' : 'completed',
      actions: (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(exp)}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-600 hover:text-primary-600 dark:text-ink-300"
          >
            <Edit3 size={12} /> Edit
          </button>
          <button
            type="button"
            onClick={() => handleDelete(exp._id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      ),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-amber-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-amber-950/20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">
            Student Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Experience &amp; Internships
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Build a chronological timeline of your internships, part-time roles, and volunteering.
          </p>
        </div>
        <Button variant="primary" size="sm" iconLeft={Plus} onClick={openCreate}>
          Add Experience
        </Button>
      </div>

      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <Timeline
          items={timelineItems}
          emptyMessage="No experience entries yet. Click 'Add Experience' to log your internships or leadership roles."
        />
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-5 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness size={18} className="text-primary-600" />
                <h2 className="text-base font-semibold text-ink-900 dark:text-white">
                  {editingId ? 'Edit Experience' : 'Add Experience'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Role Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Frontend Engineering Intern"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Organization / Company *
                </label>
                <input
                  type="text"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Acme Tech Pvt. Ltd."
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                    Type
                  </label>
                  <select
                    value={form.employmentType}
                    onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                    className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    {Object.entries(TYPE_LABELS).map(([val, lbl]) => (
                      <option key={val} value={val}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Remote / Bengaluru"
                    className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    disabled={form.isCurrent}
                    value={form.isCurrent ? '' : form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 disabled:opacity-50 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-ink-700 dark:text-ink-300">
                <input
                  type="checkbox"
                  checked={form.isCurrent}
                  onChange={(e) => setForm({ ...form, isCurrent: e.target.checked, endDate: '' })}
                  className="rounded border-ink-300 text-primary-600"
                />
                I currently work in this role
              </label>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Responsibilities &amp; Impact
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="• Built reusable UI components&#10;• Reduced API latency by 30%"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" loading={isAdding || isUpdating}>
                  {editingId ? 'Save Changes' : 'Add Experience'}
                </Button>
              </div>
            </form>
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
