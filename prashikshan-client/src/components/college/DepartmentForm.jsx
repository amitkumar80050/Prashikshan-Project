import { useState } from 'react';
import Button from '../Button';

export default function DepartmentForm({ initialValues = {}, onSubmit, onCancel, isSubmitting = false }) {
  const [name, setName] = useState(initialValues.name || '');
  const [code, setCode] = useState(initialValues.code || '');
  const [hodName, setHodName] = useState(initialValues.hodName || '');
  const [seatCapacity, setSeatCapacity] = useState(initialValues.seatCapacity || '');
  const [coursesText, setCoursesText] = useState((initialValues.courses || []).join(', '));
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      setError('Department name and unique code are required.');
      return;
    }
    setError('');
    await onSubmit?.({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      hodName: hodName.trim(),
      seatCapacity: seatCapacity ? Number(seatCapacity) : undefined,
      courses: coursesText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
            Department Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Computer Science & Engineering"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
            Department Code *
          </label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CSE"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm uppercase outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
            Head of Department (HOD)
          </label>
          <input
            type="text"
            value={hodName}
            onChange={(e) => setHodName(e.target.value)}
            placeholder="Dr. Rajesh Verma"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
            Seat Capacity
          </label>
          <input
            type="number"
            min="1"
            value={seatCapacity}
            onChange={(e) => setSeatCapacity(e.target.value)}
            placeholder="120"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
          Degree Programs / Courses (comma-separated)
        </label>
        <input
          type="text"
          value={coursesText}
          onChange={(e) => setCoursesText(e.target.value)}
          placeholder="B.Tech CSE, M.Tech AI, MCA"
          className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
          Save Department
        </Button>
      </div>
    </form>
  );
}
