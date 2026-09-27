import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useGetCollegeQuery, useAddDepartmentMutation, useRemoveDepartmentMutation } from './collegeApi';
import Button from '../../components/Button';
import { SkeletonTable } from '../../components/ui/Skeleton';

export default function DepartmentsPage() {
  const { user } = useAuth();
  const { data, isLoading } = useGetCollegeQuery(user?.college, { skip: !user?.college });
  const [addDepartment, { isLoading: adding }] = useAddDepartmentMutation();
  const [removeDepartment] = useRemoveDepartmentMutation();
  const [form, setForm] = useState({ name: '', code: '', head: '', establishedYear: '' });

  if (!user?.college) return <p className="text-sm text-ink-400">No college linked to your account yet.</p>;
  if (isLoading) return <SkeletonTable rows={4} cols={3} />;

  const departments = data?.data?.departments || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addDepartment({ id: user.college, ...form, establishedYear: Number(form.establishedYear) || undefined }).unwrap();
    setForm({ name: '', code: '', head: '', establishedYear: '' });
  };

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Departments</h1>

      <div className="mb-6 space-y-2">
        {departments.length === 0 && <p className="text-sm text-ink-400">No departments added yet.</p>}
        {departments.map((d) => (
          <div key={d._id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 dark:border-ink-800">
            <div>
              <p className="text-sm font-medium">{d.name} {d.code && `(${d.code})`}</p>
              <p className="text-xs text-ink-400">{d.head && `Head: ${d.head}`} {d.establishedYear && `· Est. ${d.establishedYear}`}</p>
            </div>
            <button onClick={() => removeDepartment({ id: user.college, deptId: d._id })} aria-label="Remove" className="text-ink-400 hover:text-red-600">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold"><Plus size={15} /> Add department</h3>
        <input placeholder="Department name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <div className="flex gap-3">
          <input placeholder="Code" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input placeholder="Head of dept." value={form.head} onChange={(e) => setForm((f) => ({ ...f, head: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input type="number" placeholder="Est. year" value={form.establishedYear} onChange={(e) => setForm((f) => ({ ...f, establishedYear: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        <Button type="submit" variant="accent" disabled={adding}>
          {adding ? 'Adding…' : 'Add department'}
        </Button>
      </form>
    </div>
  );
}