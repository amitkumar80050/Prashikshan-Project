import { useState } from 'react';
import { Briefcase, Plus, ShieldAlert } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetMyCompanyQuery,
  useListCompanyJobsQuery,
  useCreateCompanyJobMutation,
} from './companyApi';
import PostingForm from '../../components/company/PostingForm';
import Toast from '../../components/Toast';

export default function CompanyJobsPage() {
  const { user } = useAuth();
  const companyId = user?.company;
  const { data: companyRes } = useGetMyCompanyQuery();
  const company = companyRes?.data;
  const { data: jobs = [] } = useListCompanyJobsQuery(companyId, { skip: !companyId });
  const [createJob, { isLoading: creating }] = useCreateCompanyJobMutation();
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);

  const handleCreate = async (payload) => {
    try {
      await createJob({ id: companyId, ...payload }).unwrap();
      setShowForm(false);
      setToast({ message: 'Job requisition saved', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not create job posting', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Job Requisitions</h1>
          <p className="mt-1 text-sm text-ink-500">Author, structure with AI, and manage full-time and entry-level roles.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700"
        >
          <Plus size={15} /> {showForm ? 'Close Form' : 'New Job Requisition'}
        </button>
      </div>

      {company && !company.isVerified && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
          <ShieldAlert size={16} />
          <span>Verification Pending: You can save job drafts now. Live publishing unlocks once your company verification is approved.</span>
        </div>
      )}

      {showForm && (
        <PostingForm
          type="job"
          isVerified={Boolean(company?.isVerified)}
          onSubmit={handleCreate}
          submitting={creating}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {jobs.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
            <Briefcase size={28} className="mx-auto text-ink-300" />
            <p className="mt-3 text-sm text-ink-500">No job postings created yet.</p>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">{job.title}</h3>
                <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-primary-700">
                  {job.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-500">{job.location || 'Remote'}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(job.requiredSkills || job.skillsRequired || []).slice(0, 4).map((sk) => (
                  <span key={sk} className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
