import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAddAchievementMutation, useRemoveAchievementMutation } from '../studentApi';
import Button from '../../../components/Button';

const TYPES = ['academic', 'sports', 'cultural', 'technical', 'social', 'other'];

export default function AchievementsSection({ achievements }) {
  const [addAchievement, { isLoading }] = useAddAchievementMutation();
  const [removeAchievement] = useRemoveAchievementMutation();
  const [form, setForm] = useState({ title: '', description: '', type: 'technical', issuer: '' });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addAchievement(form).unwrap();
    setForm({ title: '', description: '', type: 'technical', issuer: '' });
  };

  return (
    <div>
      <div className="mb-4 space-y-2">
        {achievements.length === 0 && <p className="text-sm text-ink-400">No achievements added yet.</p>}
        {achievements.map((a) => (
          <div key={a._id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 dark:border-ink-800">
            <div>
              <p className="text-sm font-medium">{a.title}</p>
              <p className="text-xs text-ink-400 capitalize">{a.type} {a.issuer && `· ${a.issuer}`}</p>
            </div>
            <button onClick={() => removeAchievement(a._id)} aria-label="Remove" className="text-ink-400 hover:text-red-600">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">Add achievement</h3>
        <input placeholder="Title" required value={form.title} onChange={set('title')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <textarea placeholder="Description" rows={2} value={form.description} onChange={set('description')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <div className="flex gap-3">
          <select value={form.type} onChange={set('type')} className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm capitalize dark:border-ink-800 dark:bg-ink-900">
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input placeholder="Issuer (optional)" value={form.issuer} onChange={set('issuer')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        <Button type="submit" variant="accent" disabled={isLoading}>
          {isLoading ? 'Adding…' : 'Add'}
        </Button>
      </form>
    </div>
  );
}