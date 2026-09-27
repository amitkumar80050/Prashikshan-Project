import { useState, useEffect } from 'react';
import { ShieldCheck, Clock } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useGetCompanyQuery, useUpdateCompanyProfileMutation } from './companyApi';
import Button from '../../components/Button';
import { SkeletonText } from '../../components/ui/Skeleton';

export default function CompanyProfilePage() {
  const { user } = useAuth();
  const { data, isLoading } = useGetCompanyQuery(user?.company, { skip: !user?.company });
  const [updateProfile, { isLoading: saving }] = useUpdateCompanyProfileMutation();
  const [form, setForm] = useState({ name: '', industry: '', size: 'small', website: '', description: '', city: '' });

  useEffect(() => {
    if (data?.data) {
      const c = data.data;
      setForm({
        name: c.name || '',
        industry: c.industry || '',
        size: c.size || 'small',
        website: c.website || '',
        description: c.description || '',
        city: c.headquarters?.city || '',
      });
    }
  }, [data]);

  if (!user?.company) return <p className="text-sm text-ink-400">No company linked to your account yet.</p>;
  if (isLoading) return <SkeletonText lines={8} />;

  const company = data?.data;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      id: user.company,
      name: form.name,
      industry: form.industry,
      size: form.size,
      website: form.website,
      description: form.description,
      headquarters: { ...company.headquarters, city: form.city },
    }).unwrap();
  };

  return (
    <div className="max-w-xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Company Profile</h1>
        {company.isVerified ? (
          <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
            <ShieldCheck size={13} /> Verified
          </span>
        ) : (
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
            <Clock size={13} /> Pending verification
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input placeholder="Company name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <div className="flex gap-3">
          <input placeholder="Industry" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <select value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900">
            {['startup', 'small', 'medium', 'large', 'enterprise'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <input placeholder="Website" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <input placeholder="Headquarters city" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <textarea placeholder="Description" rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <Button type="submit" variant="accent" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </div>
  );
}