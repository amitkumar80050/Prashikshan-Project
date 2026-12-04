import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import Button from '../../../components/Button';
import { useAddExperienceMutation, useRemoveExperienceMutation, useUpdateExperienceMutation } from '../studentApi';

const EMPTY_FORM = { title: '', company: '', employmentType: 'internship', location: '', startDate: '', endDate: '', isCurrent: false, description: '' };
const TYPES = ['full_time', 'part_time', 'internship', 'contract', 'volunteer', 'other'];

export default function ExperienceSection({ experience = [] }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [addExperience, { isLoading: adding, error: addError }] = useAddExperienceMutation();
  const [updateExperience, { isLoading: updating, error: updateError }] = useUpdateExperienceMutation();
  const [removeExperience, { error: removeError }] = useRemoveExperienceMutation();
  const error = addError || updateError || removeError;
  const saving = adding || updating;

  const set = (key) => (event) => {
    const value = key === 'isCurrent' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value, ...(key === 'isCurrent' && value ? { endDate: '' } : {}) }));
  };

  const edit = (entry) => {
    setEditingId(entry._id);
    setForm({
      title: entry.title || '', company: entry.company || '', employmentType: entry.employmentType || 'other',
      location: entry.location || '', startDate: entry.startDate?.slice(0, 10) || '',
      endDate: entry.endDate?.slice(0, 10) || '', isCurrent: !!entry.isCurrent, description: entry.description || '',
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = { ...form, endDate: form.isCurrent || !form.endDate ? undefined : form.endDate };
    try {
      if (editingId) await updateExperience({ experienceId: editingId, ...payload }).unwrap();
      else await addExperience(payload).unwrap();
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch { /* The mutation error is shown beside the form. */ }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {experience.length === 0 && <p className="text-sm text-ink-400">Add internships, jobs, or volunteer experience to build your career timeline.</p>}
        {experience.map((entry) => (
          <article key={entry._id} className="rounded-card border border-ink-100 p-4 dark:border-ink-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink-900 dark:text-white">{entry.title}</h3>
                <p className="text-sm text-ink-600 dark:text-ink-300">{entry.company}{entry.location ? ` · ${entry.location}` : ''}</p>
                <p className="text-xs capitalize text-ink-400">{entry.employmentType?.replaceAll('_', ' ')} · {new Date(entry.startDate).toLocaleDateString()} – {entry.isCurrent ? 'Present' : entry.endDate ? new Date(entry.endDate).toLocaleDateString() : 'End date not set'}</p>
                {entry.description && <p className="mt-2 whitespace-pre-wrap text-sm text-ink-500">{entry.description}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => edit(entry)} aria-label={`Edit ${entry.title}`} className="text-ink-400 hover:text-ink-900 dark:hover:text-white"><Pencil size={15} /></button>
                <button type="button" onClick={() => removeExperience(entry._id)} aria-label={`Remove ${entry.title}`} className="text-ink-400 hover:text-red-600"><Trash2 size={15} /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <form onSubmit={submit} className="max-w-2xl space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">{editingId ? 'Edit experience' : 'Add experience'}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <input aria-label="Role title" placeholder="Role title" required maxLength={120} value={form.title} onChange={set('title')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input aria-label="Company or organization" placeholder="Company or organization" required maxLength={120} value={form.company} onChange={set('company')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <select aria-label="Experience type" value={form.employmentType} onChange={set('employmentType')} className="rounded-card border border-ink-100 px-3 py-2 text-sm capitalize dark:border-ink-800 dark:bg-ink-900">
            {TYPES.map((type) => <option key={type} value={type}>{type.replaceAll('_', ' ')}</option>)}
          </select>
          <input aria-label="Location" placeholder="Location (optional)" maxLength={120} value={form.location} onChange={set('location')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <label className="space-y-1 text-xs text-ink-500">Start date<input aria-label="Start date" type="date" required value={form.startDate} onChange={set('startDate')} className="block w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" /></label>
          <label className="space-y-1 text-xs text-ink-500">End date<input aria-label="End date" type="date" disabled={form.isCurrent} value={form.endDate} onChange={set('endDate')} className="block w-full rounded-card border border-ink-100 px-3 py-2 text-sm disabled:opacity-50 dark:border-ink-800 dark:bg-ink-900" /></label>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ink-300"><input type="checkbox" checked={form.isCurrent} onChange={set('isCurrent')} /> I currently work here</label>
        <textarea aria-label="Description" placeholder="What did you do? (optional)" rows={3} maxLength={2000} value={form.description} onChange={set('description')} className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        {error && <p role="alert" className="text-sm text-red-600">{error.data?.message || 'Could not save experience. Please retry.'}</p>}
        <div className="flex gap-2"><Button type="submit" variant="accent" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add experience'}</Button>{editingId && <Button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>Cancel</Button>}</div>
      </form>
    </div>
  );
}
