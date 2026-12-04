import { useState } from 'react';
import { BookOpen, Clock } from 'lucide-react';
import Button from '../Button';

export default function DiaryEditor({ onSubmit, isSubmitting = false }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    hoursWorked: '8',
    tasksCompleted: '',
    learnings: '',
    blockers: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tasksCompleted.trim()) return;
    await onSubmit?.({
      ...form,
      hoursWorked: Number(form.hoursWorked) || 8,
    });
    setForm((prev) => ({ ...prev, tasksCompleted: '', learnings: '', blockers: '' }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-white">
        <BookOpen size={16} className="text-primary-600" /> Log Daily Work Diary
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">Date</label>
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-medium text-ink-600 dark:text-ink-300">
            <Clock size={12} /> Hours Spent
          </label>
          <input
            type="number"
            min="1"
            max="16"
            required
            value={form.hoursWorked}
            onChange={(e) => setForm({ ...form, hoursWorked: e.target.value })}
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">Tasks Worked On *</label>
        <textarea
          rows={2}
          required
          value={form.tasksCompleted}
          onChange={(e) => setForm({ ...form, tasksCompleted: e.target.value })}
          placeholder="What did you build, test, or ship today?"
          className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">Key Learnings</label>
          <input
            type="text"
            value={form.learnings}
            onChange={(e) => setForm({ ...form, learnings: e.target.value })}
            placeholder="Concepts or tools learned"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600 dark:text-ink-300">Blockers (optional)</label>
          <input
            type="text"
            value={form.blockers}
            onChange={(e) => setForm({ ...form, blockers: e.target.value })}
            placeholder="Any blockers needing mentor help?"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
          {isSubmitting ? 'Submitting…' : 'Submit Daily Log'}
        </Button>
      </div>
    </form>
  );
}
