import { useState } from 'react';
import { CheckCircle2, Search, ShieldOff } from 'lucide-react';
import AdminNav from './components/AdminNav';
import { useGetContentCatalogQuery, useModerateContentItemMutation } from './adminApi';
import Toast from '../../components/Toast';

const TABS = [
  { id: 'courses', label: 'Courses' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'internships', label: 'Internships' },
  { id: 'projects', label: 'Projects' },
  { id: 'colleges', label: 'Colleges' },
  { id: 'companies', label: 'Companies' },
];

export default function AdminContentPage() {
  const [type, setType] = useState('courses');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  const { data: items = [], isLoading } = useGetContentCatalogQuery({ type, search });
  const [moderate] = useModerateContentItemMutation();

  const handleModerate = async (item, payload) => {
    try {
      await moderate({ type, id: item._id, ...payload }).unwrap();
      setToast({ message: 'Moderation decision logged in AuditLog', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Moderation failed', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <AdminNav />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Content & Entity Governance</h1>
          <p className="mt-1 text-sm text-ink-500">
            Inspect, approve, or take down courses, jobs, internships, projects, colleges, and companies.
          </p>
        </div>
        <div className="relative min-w-[240px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${type}...`}
            className="w-full rounded-xl border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setType(t.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              type === t.id
                ? 'bg-primary-600 text-white'
                : 'border border-ink-200 bg-white text-ink-600 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center text-sm text-ink-400 dark:border-ink-800 dark:bg-ink-900">
          No {type} found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="flex flex-col justify-between rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                    {item.title || item.name}
                  </h3>
                  <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-ink-700 dark:bg-ink-800 dark:text-ink-200">
                    {item.status || (item.isVerified ? 'verified' : 'pending')}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-500">
                  {item.description || item.industry || item.email || 'Platform entity'}
                </p>
              </div>

              <div className="mt-4 flex gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
                {['colleges', 'companies'].includes(type) ? (
                  <button
                    type="button"
                    onClick={() => handleModerate(item, { isVerified: !item.isVerified })}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={12} /> {item.isVerified ? 'Revoke Verify' : 'Verify'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleModerate(item, {
                        status: item.status === 'closed' ? 'open' : 'closed',
                        reason: 'Admin moderation toggle',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <ShieldOff size={12} /> {item.status === 'closed' ? 'Restore' : 'Takedown'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
