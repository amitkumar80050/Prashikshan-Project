import { useState } from 'react';
import { useGetAllCoursesQuery, useCreateCourseMutation } from './courseApi';

export default function TrainerCourses() {
  const { data, isLoading } = useGetAllCoursesQuery();
  const [createCourse] = useCreateCourseMutation();
  const [form, setForm] = useState({ title: '', description: '', category: '', level: 'beginner', duration: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createCourse(form).unwrap();
    setForm({ title: '', description: '', category: '', level: 'beginner', duration: '' });
  };

  const courses = data?.courses || [];

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-card bg-white p-4 shadow dark:bg-ink-900 md:grid-cols-2">
        <input className="input" placeholder="Title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input className="input" placeholder="Category" value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <select className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <input className="input" placeholder="Duration" value={form.duration}
          onChange={(e) => setForm({ ...form, duration: e.target.value })} />
        <textarea className="input md:col-span-2" placeholder="Description" rows={3} value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn-primary md:col-span-2" type="submit">Create Course</button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading ? <div>Loading...</div> : courses.map((c) => (
          <div key={c._id} className="rounded-card bg-white p-4 shadow dark:bg-ink-900">
            <h3 className="font-medium">{c.title}</h3>
            <p className="text-sm text-ink-500">{c.category} · {c.level}</p>
            <p className="text-sm text-ink-500">{c.duration}</p>
          </div>
        ))}
      </div>
    </div>
  );
}