import { useState } from 'react';
import { Mail, UserRoundPlus, UsersRound } from 'lucide-react';
import Button from '../../components/Button';
import useAuth from '../../hooks/useAuth';
import { useInviteCompanyMentorMutation, useListCompanyMentorsQuery } from './companyApi';

const EMPTY_FORM = { firstName: '', lastName: '', email: '' };

export default function CompanyMentorsPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useListCompanyMentorsQuery(user?.company, { skip: !user?.company });
  const [inviteMentor, { isLoading: inviting, error }] = useInviteCompanyMentorMutation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState('');
  const mentors = data?.data || [];

  const submit = async (event) => {
    event.preventDefault();
    setNotice('');
    try {
      await inviteMentor({ id: user.company, ...form }).unwrap();
      setNotice(`Invitation sent to ${form.email}.`);
      setForm(EMPTY_FORM);
    } catch {
      // The mutation error is shown with the form.
    }
  };

  if (!user?.company) return <p className="text-sm text-ink-500">Link a company to your account to manage company mentors.</p>;

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-ink-200 pb-4 dark:border-ink-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">Company workspace</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900 dark:text-white">Mentorship</h1>
        </div>
        <span className="inline-flex items-center gap-2 text-sm text-ink-500"><UsersRound size={17} /> {mentors.length} mentor{mentors.length === 1 ? '' : 's'}</span>
      </header>

      <form onSubmit={submit} className="grid gap-4 border-b border-ink-200 pb-6 dark:border-ink-800 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr_auto] lg:items-end">
        <label className="text-sm font-medium text-ink-700 dark:text-ink-200">First name
          <input required maxLength={80} value={form.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
        </label>
        <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Last name
          <input required maxLength={80} value={form.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
        </label>
        <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Work email
          <input required type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
        </label>
        <Button type="submit" variant="accent" disabled={inviting} className="sm:col-span-2 lg:col-span-1">
          <UserRoundPlus size={16} /> {inviting ? 'Sending…' : 'Invite mentor'}
        </Button>
        {(error || notice) && <p role={error ? 'alert' : 'status'} className={`text-sm sm:col-span-2 lg:col-span-4 ${error ? 'text-red-700' : 'text-green-700'}`}>
          {error ? error.data?.message || 'Could not send the invitation.' : notice}
        </p>}
      </form>

      {isError ? (
        <p role="alert" className="border-y border-red-200 py-4 text-sm text-red-700">Could not load company mentors. <button type="button" onClick={refetch} className="font-semibold underline">Retry</button></p>
      ) : isLoading ? (
        <p className="py-5 text-sm text-ink-500">Loading company mentors…</p>
      ) : mentors.length ? (
        <div className="divide-y divide-ink-100 dark:divide-ink-800">
          {mentors.map((mentor) => (
            <article key={mentor._id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-ink-900 dark:text-white">{mentor.firstName} {mentor.lastName}</h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-500"><Mail size={13} /> {mentor.email}</p>
              </div>
              <span className="rounded-full border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-600 dark:border-ink-700 dark:text-ink-300">
                {mentor.mentorApproval?.status === 'pending' ? 'Profile pending review' : 'Invitation sent'}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <p className="border-y border-ink-200 py-8 text-center text-sm text-ink-500 dark:border-ink-800">No company mentors yet.</p>
      )}
    </section>
  );
}