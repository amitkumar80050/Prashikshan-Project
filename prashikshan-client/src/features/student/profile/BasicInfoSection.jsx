import { useState } from 'react';
import { useUpdateMyStudentProfileMutation } from '../studentApi';
import Button from '../../../components/Button';

export default function BasicInfoSection({ student }) {
  const [updateProfile, { isLoading }] = useUpdateMyStudentProfileMutation();
  const [form, setForm] = useState({
    department: student?.department || '',
    course: student?.course || '',
    year: student?.year || '',
    semester: student?.semester || '',
    cgpa: student?.cgpa || '',
    enrollmentNumber: student?.enrollmentNumber || '',
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      ...form,
      year: Number(form.year) || undefined,
      semester: Number(form.semester) || undefined,
      cgpa: Number(form.cgpa) || undefined,
    }).unwrap();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <input placeholder="Enrollment number" value={form.enrollmentNumber} onChange={set('enrollmentNumber')}
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
      <input placeholder="Department" value={form.department} onChange={set('department')}
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
      <input placeholder="Course" value={form.course} onChange={set('course')}
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
      <div className="flex gap-3">
        <input type="number" placeholder="Year" min="1" max="6" value={form.year} onChange={set('year')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <input type="number" placeholder="Semester" min="1" max="12" value={form.semester} onChange={set('semester')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <input type="number" placeholder="CGPA" step="0.01" min="0" max="10" value={form.cgpa} onChange={set('cgpa')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
      </div>
      <Button type="submit" variant="accent" disabled={isLoading}>
        {isLoading ? 'Saving…' : 'Save'}
      </Button>
    </form>
  );
}