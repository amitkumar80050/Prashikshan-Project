import { Link } from 'react-router-dom';
import { Briefcase, Eye, Plus, Rocket } from 'lucide-react';
import { useListInternshipsQuery, usePublishInternshipMutation, useCloseInternshipMutation } from '../../internships/internshipsApi';
import Button from '../../../components/Button';
import StatusBadge from '../../../components/StatusBadge';
import { SkeletonTable } from '../../../components/ui/Skeleton';

export default function InternshipManagePage() {
  const { data, isLoading } = useListInternshipsQuery({ status: '' });
  const [publish] = usePublishInternshipMutation();
  const [close] = useCloseInternshipMutation();

  const postings = data?.data || [];
  const summary = {
    total: postings.length,
    published: postings.filter((item) => item.status === 'published').length,
    draft: postings.filter((item) => item.status === 'draft').length,
    applicants: postings.reduce((sum, item) => sum + (item.applicantCount || 0), 0),
  };

  if (isLoading) return <SkeletonTable rows={5} cols={5} />;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-teal-800 p-5 text-white shadow-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-teal-100">talent pipeline</p>
            <h1 className="mt-1 text-2xl font-semibold">Internship Postings</h1>
          </div>
          <Link to="/company/internships/new">
            <Button variant="accent" className="bg-amber-400 text-slate-900 hover:bg-amber-300">
              <Plus size={16} /> New posting
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Total postings</p>
          <p className="mt-2 text-3xl font-semibold">{summary.total}</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Published</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-600">{summary.published}</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Drafts</p>
          <p className="mt-2 text-3xl font-semibold text-amber-600">{summary.draft}</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Applicants</p>
          <p className="mt-2 text-3xl font-semibold text-indigo-600">{summary.applicants}</p>
        </div>
      </div>

      <div className="space-y-3">
        {postings.map((posting) => (
          <div key={posting._id} className="rounded-card border border-ink-100 bg-white p-4 transition hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-accent-600">
                  <Briefcase size={14} />
                  {posting.company?.name || 'Company'}
                </div>
                <p className="text-lg font-semibold text-ink-900 dark:text-white">{posting.title}</p>
                <p className="mt-1 text-xs text-ink-400">
                  {posting.applicantCount || 0} applicants · deadline {posting.applicationDeadline ? new Date(posting.applicationDeadline).toLocaleDateString() : 'Not set'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={posting.status} />
                <Link to={`/company/internships/${posting._id}/applicants`} className="inline-flex items-center gap-1 text-xs font-medium text-accent-600 hover:underline">
                  <Eye size={12} /> View applicants
                </Link>
                {posting.status === 'draft' && (
                  <button type="button" onClick={() => publish(posting._id)} className="text-xs font-medium text-emerald-600 hover:underline">Publish</button>
                )}
                {posting.status === 'published' && (
                  <button type="button" onClick={() => close(posting._id)} className="text-xs font-medium text-red-600 hover:underline">Close</button>
                )}
                <Link to={`/company/internships/${posting._id}/applicants`} className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-200">
                  <Rocket size={12} /> Review
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}