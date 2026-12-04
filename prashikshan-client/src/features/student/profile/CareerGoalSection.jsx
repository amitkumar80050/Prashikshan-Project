import { useEffect, useState } from 'react';
import { useUpdateCareerGoalMutation } from '../studentApi';
import Button from '../../../components/Button';

const EMPTY_GOAL = { targetRole: '', industry: '', targetDate: '', details: '' };

export default function CareerGoalSection({ careerGoal }) {
  const [form, setForm] = useState({
    ...EMPTY_GOAL,
    ...(careerGoal || {}),
    targetDate: careerGoal?.targetDate?.slice(0, 10) || '',
  });
  const [saveGoal, { isLoading, error, isSuccess }] = useUpdateCareerGoalMutation();

  useEffect(() => {
    setForm({
      ...EMPTY_GOAL,
      ...(careerGoal || {}),
      targetDate: careerGoal?.targetDate?.slice(0, 10) || '',
    });
  }, [careerGoal]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    try {
      await saveGoal({ ...form, targetDate: form.targetDate || undefined }).unwrap();
    } catch { /* The mutation error is shown with the form. */ }
  };

  return (
    <form onSubmit={submit} className="max-w-xl space-y-4">
      <p className="text-sm text-ink-500">Choose a goal to personalize your learning and opportunity planning.</p>
      <label className="block space-y-1 text-sm font-medium text-ink-700 dark:text-ink-200">Target role
        <input required maxLength={120} value={form.targetRole} onChange={set('targetRole')} placeholder="e.g. Product designer" className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm font-normal dark:border-ink-800 dark:bg-ink-900" />
      </label>
      <label className="block space-y-1 text-sm font-medium text-ink-700 dark:text-ink-200">Industry
        <input maxLength={120} value={form.industry} onChange={set('industry')} placeholder="e.g. Education technology" className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm font-normal dark:border-ink-800 dark:bg-ink-900" />
      </label>
      <label className="block space-y-1 text-sm font-medium text-ink-700 dark:text-ink-200">Target date
        <input type="date" value={form.targetDate} onChange={set('targetDate')} className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm font-normal dark:border-ink-800 dark:bg-ink-900" />
      </label>
      <label className="block space-y-1 text-sm font-medium text-ink-700 dark:text-ink-200">What are you working toward?
        <textarea rows={4} maxLength={1000} value={form.details} onChange={set('details')} placeholder="Add the kind of work, skills, or impact you want to focus on." className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm font-normal dark:border-ink-800 dark:bg-ink-900" />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error.data?.message || 'Could not save your career goal. Please retry.'}</p>}
      {isSuccess && <p role="status" className="text-sm text-green-600">Career goal saved.</p>}
      <Button type="submit" variant="accent" disabled={isLoading}>{isLoading ? 'Saving…' : 'Save career goal'}</Button>
    </form>
  );
}
