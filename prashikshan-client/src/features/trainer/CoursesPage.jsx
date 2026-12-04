import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useGetMyCoursesQuery, useCreateCourseMutation, useDeleteCourseMutation } from './trainerApi';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import CourseForm from './CourseForm';

export default function CoursesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = useGetMyCoursesQuery({ page, limit: 10 });
  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [deleteCourse] = useDeleteCourseMutation();

  const [open, setOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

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
        <Button variant="ghost" onClick={() => handleDelete(row)}>
          Delete
        </Button>
      ),
    },
  ];

  const handleCreate = (course) => createCourse(course).unwrap();

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"?`)) return;
    setActionMessage('');
    try {
      await deleteCourse(course._id).unwrap();
    } catch (requestError) {
      setActionMessage(requestError?.data?.message || 'Course could not be deleted.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">My Courses</h1>
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New course
        </Button>
      </div>

      {actionMessage && <p role="alert" className="mb-3 text-sm text-red-600">{actionMessage}</p>}
      {isError && <p role="alert" className="mb-3 text-sm text-red-600">{error?.data?.message || 'Could not load courses.'}</p>}
      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />

      <CourseForm open={open} onClose={() => setOpen(false)} onCreate={handleCreate} isSaving={isCreating} />
    </div>
  );
}