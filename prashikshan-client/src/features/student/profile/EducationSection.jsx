import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAddEducationMutation, useRemoveEducationMutation } from '../studentApi';
import Button from '../../../components/Button';

const LEVELS = ['secondary', 'higher_secondary', 'undergraduate', 'postgraduate', 'other'];

export default function EducationSection({ education }) {
  const [addEducation, { isLoading }] = useAddEducationMutation();
  const [removeEducation] = useRemoveEducationMutation();
  const [form, setForm] = useState({ level: 'undergraduate', institution: '', fieldOfStudy: '', startYear: '', endYear: '', percentageOrCgpa: '' });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addEducation({
      ...form,
      startYear: Number(form.startYear) || undefined,
      endYear: Number(form.endYear) || undefined,
      percentageOrCgpa: Number(form.percentageOrCgpa) || undefined,
    }).unwrap();
    setForm({ level: 'undergraduate', institution: '', fieldOfStudy: '', startYear: '', endYear: '', percentageOrCgpa: '' });
  };

  return (
    <div>
      <div className="mb-4 space-y-2">
        {education.length === 0 && <p className="text-sm text-ink-400">No education entries yet.</p>}
        {education.map((edu) => (
          <div key={edu._id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 dark:border-ink-800">
            <div>
              <p className="text-sm font-medium">{edu.institution}</p>
              <p className="text-xs capitalize text-ink-400">
                {edu.level.replace('_', ' ')} {edu.fieldOfStudy && `· ${edu.fieldOfStudy}`} {edu.startYear && `· ${edu.startYear}–${edu.endYear || 'present'}`}
              </p>
            </div>
            <button onClick={() => removeEducation(edu._id)} aria-label="Remove" className="text-ink-400 hover:text-red-600">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">Add education</h3>
        <select value={form.level} onChange={set('level')} className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm capitalize dark:border-ink-800 dark:bg-ink-900">
          {LEVELS.map((l) => <option key={l} value={l}>{l.replace('_', ' ')}</option>)}
        </select>
        <input placeholder="Institution" required value={form.institution} onChange={set('institution')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <input placeholder="Field of study" value={form.fieldOfStudy} onChange={set('fieldOfStudy')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <div className="flex gap-3">
          <input type="number" placeholder="Start year" value={form.startYear} onChange={set('startYear')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input type="number" placeholder="End year" value={form.endYear} onChange={set('endYear')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input type="number" placeholder="%/CGPA" value={form.percentageOrCgpa} onChange={set('percentageOrCgpa')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        <Button type="submit" variant="accent" disabled={isLoading}>
          {isLoading ? 'Adding…' : 'Add'}
        </Button>
      </form>
    </div>
  );
}