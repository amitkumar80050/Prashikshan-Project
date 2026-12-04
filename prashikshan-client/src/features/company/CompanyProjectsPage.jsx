import { useState } from 'react';
import { FolderKanban, Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetMyCompanyQuery,
  useListCompanyProjectsQuery,
  useCreateCompanyProjectMutation,
} from './companyApi';
import PostingForm from '../../components/company/PostingForm';
import Toast from '../../components/Toast';

export default function CompanyProjectsPage() {
  const { user } = useAuth();
  const companyId = user?.company;
  const { data: companyRes } = useGetMyCompanyQuery();
  const company = companyRes?.data;
  const { data: projects = [] } = useListCompanyProjectsQuery(companyId, { skip: !companyId });
  const [createProject, { isLoading: creating }] = useCreateCompanyProjectMutation();
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);

  const handleCreate = async (payload) => {
    try {
      await createProject({ id: companyId, ...payload }).unwrap();
      setShowForm(false);
      setToast({ message: 'Industry capstone project published', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not create project', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Industry Capstone Projects</h1>
          <p className="mt-1 text-sm text-ink-500">Sponsor live micro-projects and portfolio challenges for students.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700"
        >
          <Plus size={15} /> {showForm ? 'Close Form' : 'Sponsor Project'}
        </button>
      </div>

      {showForm && (
        <PostingForm
          type="project"
          isVerified={Boolean(company?.isVerified)}
          onSubmit={handleCreate}
          submitting={creating}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
            <FolderKanban size={28} className="mx-auto text-ink-300" />
            <p className="mt-3 text-sm text-ink-500">No company-sponsored projects yet.</p>
          </div>
        ) : (
          projects.map((p) => (
            <div key={p._id} className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">{p.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-ink-500">{p.description}</p>
            </div>
          ))
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
