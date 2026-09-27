import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateInternshipMutation } from '../../internships/internshipsApi';
import Button from '../../../components/Button';

export default function InternshipFormPage() {
  const navigate = useNavigate();
  const [createInternship, { isLoading, error }] = useCreateInternshipMutation();
  const [form, setForm] = useState({
    title: '', description: '', durationValue: '', durationUnit: 'months',
    locationMode: 'remote', city: '', stipendAmount: '', isPaid: true,
    applicationDeadline: '', openings: 1,
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      duration: { value: Number(form.durationValue), unit: form.durationUnit },
      location: { mode: form.locationMode, city: form.city },
      stipend: { amount: Number(form.stipendAmount) || 0, isPaid: form.isPaid },
      applicationDeadline: form.applicationDeadline,
      openings: Number(form.openings),
    };
    const result = await createInternship(payload).unwrap();
    navigate(`/company/internships`);
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-lg font-semibold">New Internship Posting</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input placeholder="Title" required value={form.title} onChange={set('title')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <textarea placeholder="Description" required rows={4} value={form.description} onChange={set('description')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />

        <div className="flex gap-3">
          <input type="number" placeholder="Duration" required value={form.durationValue} onChange={set('durationValue')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <select value={form.durationUnit} onChange={set('durationUnit')}
            className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900">
            <option value="weeks">Weeks</option>
            <option value="months">Months</option>
          </select>
        </div>

        <div className="flex gap-3">
          <select value={form.locationMode} onChange={set('locationMode')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900">
            <option value="remote">Remote</option>
            <option value="onsite">Onsite</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <input placeholder="City" value={form.city} onChange={set('city')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>

        <input type="number" placeholder="Monthly stipend (₹)" value={form.stipendAmount} onChange={set('stipendAmount')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />

        <div>
          <label className="mb-1 block text-sm font-medium">Application deadline</label>
          <input type="date" required value={form.applicationDeadline} onChange={set('applicationDeadline')}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>

        <input type="number" placeholder="Openings" value={form.openings} onChange={set('openings')}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />

        {error && <p className="text-sm text-red-600">{error.data?.message || 'Failed to create posting.'}</p>}

        <Button type="submit" variant="accent" disabled={isLoading}>
          {isLoading ? 'Creating…' : 'Create draft'}
        </Button>
      </form>
    </div>
  );
}