import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Building2, Clock } from 'lucide-react';
import Button from '../../components/Button';
import { setCredentials } from '../auth/authSlice';
import { useCreateCompanyMutation } from './companyApi';

const INITIAL_FORM = {
  name: '',
  registrationNumber: '',
  industry: '',
  size: 'small',
  website: '',
  description: '',
  city: '',
  state: '',
  country: 'India',
};

export default function CompanySetupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, accessToken } = useSelector((state) => state.auth);
  const [createCompany, { isLoading, error }] = useCreateCompanyMutation();
  const [form, setForm] = useState(INITIAL_FORM);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    try {
      const company = await createCompany({
        name: form.name.trim(),
        registrationNumber: form.registrationNumber.trim(),
        industry: form.industry.trim(),
        size: form.size,
        website: form.website.trim(),
        description: form.description.trim(),
        headquarters: { city: form.city.trim(), state: form.state.trim(), country: form.country.trim() },
      }).unwrap();
      dispatch(setCredentials({ user: { ...user, company: company.data._id }, accessToken }));
      navigate('/company/dashboard');
    } catch {
      // The API error is displayed with the form.
    }
  };

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="rounded-card bg-accent-50 p-3 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300"><Building2 size={22} /></span>
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Register your company</h1>
          <p className="mt-1 text-sm text-ink-500">Set up your organization before publishing opportunities.</p>
        </div>
      </div>

      <div className="mb-5 flex gap-3 border-y border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
        <Clock size={18} className="mt-0.5 shrink-0" />
        <p>Your profile will be marked pending until an administrator verifies your registration.</p>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Company name
            <input required maxLength={120} value={form.name} onChange={update('name')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Registration number
            <input required maxLength={80} value={form.registrationNumber} onChange={update('registrationNumber')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Industry
            <input value={form.industry} onChange={update('industry')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Organization size
            <select value={form.size} onChange={update('size')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900">
              {['startup', 'small', 'medium', 'large', 'enterprise'].map((size) => <option key={size} value={size}>{size[0].toUpperCase() + size.slice(1)}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Website
            <input type="url" value={form.website} onChange={update('website')} placeholder="https://example.com" className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">City
            <input value={form.city} onChange={update('city')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">State
            <input value={form.state} onChange={update('state')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-200">Country
            <input value={form.country} onChange={update('country')} className="mt-1.5 w-full rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
          </label>
        </div>
        <label className="block text-sm font-medium text-ink-700 dark:text-ink-200">About the company
          <textarea rows={4} maxLength={2000} value={form.description} onChange={update('description')} className="mt-1.5 w-full resize-y rounded-card border border-ink-200 bg-white px-3 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-900" />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error.data?.message || 'Could not register the company. Check the details and try again.'}</p>}
        <div className="flex justify-end"><Button type="submit" variant="accent" disabled={isLoading}>{isLoading ? 'Registering…' : 'Register company'}</Button></div>
      </form>
    </section>
  );
}