import { useEffect, useState } from 'react';
import { Building2, UserRound } from 'lucide-react';
import { useGetTrainerProfileQuery, useUpdateTrainerProfileMutation } from './trainerApi';
import Button from '../../components/Button';

const EMPTY_FORM = {
  bio: '',
  experienceYears: 0,
  expertise: '',
  linkedin: '',
  institute: { name: '', email: '', phone: '', website: '', address: '', description: '' },
};

export default function TrainerProfile() {
  const { data: profile, isLoading, isError, error } = useGetTrainerProfileQuery();
  const [updateProfile, { isLoading: isSaving, isSuccess }] = useUpdateTrainerProfileMutation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        bio: profile.bio || '',
        experienceYears: profile.experienceYears || 0,
        expertise: (profile.expertise || []).join(', '),
        linkedin: profile.linkedin || '',
        institute: { ...EMPTY_FORM.institute, ...profile.institute },
      });
    }
  }, [profile]);

  const updateInstitute = (field, value) => {
    setForm((current) => ({ ...current, institute: { ...current.institute, [field]: value } }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaveError('');
    try {
      await updateProfile({
        bio: form.bio.trim(),
        experienceYears: Number(form.experienceYears),
        expertise: form.expertise.split(',').map((item) => item.trim()).filter(Boolean),
        linkedin: form.linkedin.trim(),
        institute: Object.fromEntries(
          Object.entries(form.institute).map(([key, value]) => [key, value.trim()])
        ),
      }).unwrap();
    } catch (requestError) {
      setSaveError(requestError?.data?.message || 'Your profile could not be saved. Please try again.');
    }
  };

  if (isLoading) return <p className="text-ink-500">Loading your profile…</p>;
  if (isError) return <p role="alert" className="text-sm text-red-600">{error?.data?.message || 'Could not load your profile.'}</p>;

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Trainer & institute profile</h1>
        <p className="mt-1 text-sm text-ink-500">Keep your teaching and institute information up to date.</p>
      </header>
      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset className="space-y-4 rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
          <legend className="flex items-center gap-2 px-2 font-semibold text-ink-900 dark:text-white">
            <UserRound size={18} /> Trainer details
          </legend>
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300">
            Professional bio
            <textarea className="input mt-1 w-full" rows={4} maxLength={2000} value={form.bio}
              onChange={(event) => setForm({ ...form, bio: event.target.value })} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink-700 dark:text-ink-300">
              Areas of expertise
              <input className="input mt-1 w-full" value={form.expertise} placeholder="React, UX design"
                onChange={(event) => setForm({ ...form, expertise: event.target.value })} />
            </label>
            <label className="block text-sm font-medium text-ink-700 dark:text-ink-300">
              Years of experience
              <input className="input mt-1 w-full" type="number" min="0" max="60" value={form.experienceYears}
                onChange={(event) => setForm({ ...form, experienceYears: event.target.value })} />
            </label>
          </div>
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300">
            LinkedIn profile
            <input className="input mt-1 w-full" type="url" value={form.linkedin}
              onChange={(event) => setForm({ ...form, linkedin: event.target.value })} />
          </label>
        </fieldset>

        <fieldset className="space-y-4 rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
          <legend className="flex items-center gap-2 px-2 font-semibold text-ink-900 dark:text-white">
            <Building2 size={18} /> Institute information
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['name', 'Institute name'], ['email', 'Contact email'], ['phone', 'Contact phone'], ['website', 'Website'],
            ].map(([field, label]) => (
              <label key={field} className="block text-sm font-medium text-ink-700 dark:text-ink-300">
                {label}
                <input className="input mt-1 w-full" type={field === 'email' ? 'email' : field === 'website' ? 'url' : 'text'}
                  value={form.institute[field]} onChange={(event) => updateInstitute(field, event.target.value)} />
              </label>
            ))}
          </div>
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300">
            Address
            <input className="input mt-1 w-full" value={form.institute.address}
              onChange={(event) => updateInstitute('address', event.target.value)} />
          </label>
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300">
            About the institute
            <textarea className="input mt-1 w-full" rows={3} maxLength={2000} value={form.institute.description}
              onChange={(event) => updateInstitute('description', event.target.value)} />
          </label>
        </fieldset>
        {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
        {isSuccess && <p role="status" className="text-sm text-teal-700">Profile saved successfully.</p>}
        <div className="flex justify-end">
          <Button type="submit" variant="accent" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save profile'}</Button>
        </div>
      </form>
    </section>
  );
}