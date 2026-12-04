import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { useTrainingAssistMutation } from './trainerApi';

const EMPTY_FORM = { title: '', description: '', category: '' };

export default function CourseForm({ open, onClose, onCreate, isSaving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [assist, { isLoading: assisting }] = useTrainingAssistMutation();

  useEffect(() => {
    if (open) setError('');
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await onCreate({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
      });
      setForm(EMPTY_FORM);
      onClose();
    } catch (requestError) {
      setError(requestError?.data?.message || 'Course could not be created.');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a new course">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink-700">
          Course title
          <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })}
            required maxLength={160} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500" />
        </label>
        <label className="block text-sm font-medium text-ink-700">
          Category
          <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}
            maxLength={100} placeholder="e.g. Web development"
            className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500" />
        </label>
        <label className="block text-sm font-medium text-ink-700">
          <div className="flex items-center justify-between">
            <span>Description</span>
            <button
              type="button"
              disabled={assisting || !form.title.trim()}
              onClick={async () => {
                try {
                  const res = await assist({ mode: 'lesson_outline', topic: form.title, courseTitle: form.title }).unwrap();
                  const outline = (res?.lessonOutline || []).join('\n');
                  setForm((prev) => ({
                    ...prev,
                    description: `${res?.studySummary || ''}\n\n${outline}`.trim(),
                  }));
                } catch {}
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-50"
            >
              <Sparkles size={12} /> {assisting ? 'Drafting...' : 'AI Outline'}
            </button>
          </div>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={4} maxLength={3000} required
            className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500" />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" variant="accent" className="w-full" disabled={isSaving}>
          {isSaving ? 'Creating…' : 'Create course'}
        </Button>
      </form>
    </Modal>
  );
}
