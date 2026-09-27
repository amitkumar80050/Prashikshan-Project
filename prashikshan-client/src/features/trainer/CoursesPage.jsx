import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useGetMyCoursesQuery, useCreateCourseMutation, useDeleteCourseMutation } from './trainerApi';
import DataTable from '../../components/DataTable';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';

export default function CoursesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetMyCoursesQuery({ page, limit: 10 });
  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [deleteCourse] = useDeleteCourseMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');

  const columns = [
    {
      key: 'title',
      label: 'Title',
      render: (row) => (
        <Link to={`/trainer/courses/${row._id}`} className="font-medium text-ink-900 hover:underline">
          {row.title}
        </Link>
      ),
    },
    { key: 'category', label: 'Category' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'totalVideoCount', label: 'Videos' },
    {
      key: 'actions',
      label: '',
      render: (row) => (
        <Button variant="ghost" onClick={() => deleteCourse(row._id)}>
          Delete
        </Button>
      ),
    },
  ];

  const handleCreate = async (e) => {
    e.preventDefault();
    await createCourse({ title, description, category }).unwrap();
    setOpen(false);
    setTitle('');
    setDescription('');
    setCategory('');
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">My Courses</h1>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New course
        </Button>
      </div>

      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />

      <Modal open={open} onClose={() => setOpen(false)} title="Create a new course">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Course title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. Web Development)"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Creating…' : 'Create course'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}