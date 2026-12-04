import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, Building2, CalendarDays, IndianRupee, MapPin } from 'lucide-react';
import { useGetJobQuery, useApplyToJobMutation } from './jobApi';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import BookmarkButton from '../bookmarks/BookmarkButton';

export default function JobDetailPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { data: job, isLoading, isError, refetch } = useGetJobQuery(jobId, { skip: !jobId });
  const [applyToJob, { isLoading: isApplying, isSuccess, error }] = useApplyToJobMutation();
  const [resumeSnapshotUrl, setResumeSnapshotUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-4 py-8">
        <div className="h-6 w-32 animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
        <div className="h-40 w-full animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="h-20 w-full animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="max-w-xl py-12">
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
            <Briefcase size={24} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              Job Posting Not Found
            </h2>
            <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
              This job posting may have expired, been archived, or removed by the hiring company.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-700"
            >
              <ArrowLeft size={14} /> Back to Job Board
            </button>
            <button
              type="button"
              onClick={refetch}
              className="rounded-xl border border-ink-200 px-4 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const deadlinePassed = job.applicationDeadline && new Date(job.applicationDeadline) < new Date();
  const canApply = job.status === 'open' && !deadlinePassed;

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await applyToJob({ jobId, resumeSnapshotUrl, coverLetter }).unwrap();
    } catch {
      // Mutation error is rendered below.
    }
  };

  return (
    <div className="max-w-3xl">
      <button type="button" onClick={() => navigate('/jobs')} className="mb-4 inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink-900">
        <ArrowLeft size={15} /> Job board
      </button>
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-teal-800 p-6 text-white shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-teal-100"><Briefcase size={13} /> {job.jobType?.replace('-', ' ') || 'Full-time'} role</p>
            <h1 className="font-display text-2xl font-semibold">{job.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-200"><Building2 size={14} /> {job.company?.name || 'Hiring company'}</p>
          </div>
          <div className="flex items-center gap-2">
            <BookmarkButton id={job._id} type="job" title={job.title} subtitle={job.company?.name} path={`/jobs/${job._id}`} />
            <StatusBadge status={job.status} />
          </div>
        </div>
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-card border border-ink-100 bg-paper p-3 text-sm"><MapPin className="mr-2 inline" size={15} />{job.location || 'Location flexible'}{job.workMode ? ` · ${job.workMode}` : ''}</div>
        <div className="rounded-card border border-ink-100 bg-paper p-3 text-sm"><Briefcase className="mr-2 inline" size={15} />{job.experienceRequired?.min || 0}-{job.experienceRequired?.max || 0} years experience</div>
        {job.salaryRange?.min != null && <div className="rounded-card border border-ink-100 bg-paper p-3 text-sm"><IndianRupee className="mr-2 inline" size={15} />₹{job.salaryRange.min.toLocaleString()} - ₹{(job.salaryRange.max || job.salaryRange.min).toLocaleString()} / year</div>}
        {job.applicationDeadline && <div className="rounded-card border border-ink-100 bg-paper p-3 text-sm"><CalendarDays className="mr-2 inline" size={15} />Apply by {new Date(job.applicationDeadline).toLocaleDateString()}</div>}
      </div>
      <p className="mb-6 whitespace-pre-line text-ink-700">{job.description}</p>

      <div className="mb-6 flex flex-wrap gap-2">
        {(job.skillsRequired || []).map((skill) => (
          <span key={skill} className="rounded-full bg-ink-50 px-2.5 py-0.5 text-xs text-ink-700">
            {skill}
          </span>
        ))}
      </div>

      {job.eligibility?.minCGPA > 0 && (
        <p className="mb-6 text-sm text-ink-500">Minimum CGPA required: {job.eligibility.minCGPA}</p>
      )}

      {!canApply ? (
        <p className="rounded-card border border-ink-100 bg-ink-50 p-4 text-sm text-ink-600">Applications are closed for this role.</p>
      ) : isSuccess ? (
        <div className="rounded-card border border-teal-100 bg-teal-100/40 p-4 text-sm text-teal-600">
          Application submitted!{' '}
          <button type="button" onClick={() => navigate('/jobs/mine')} className="underline">
            Track your applications
          </button>
        </div>
      ) : (
        <form onSubmit={handleApply} className="space-y-3 rounded-card border border-ink-100 bg-paper p-5 shadow-card">
          <label htmlFor="resume-url" className="block text-sm font-medium text-ink-700">
            Resume link
          </label>
          <input
            id="resume-url"
            value={resumeSnapshotUrl}
            onChange={(e) => setResumeSnapshotUrl(e.target.value)}
            placeholder="https://…"
            type="url"
            pattern="https?://.+"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <label htmlFor="cover-letter" className="block text-sm font-medium text-ink-700">
            Cover letter (optional)
          </label>
          <textarea
            id="cover-letter"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={3}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          {error && <p role="alert" className="text-sm text-red-600">{error.data?.message || 'Could not submit application.'}</p>}
          <Button type="submit" variant="accent" disabled={isApplying}>
            {isApplying ? 'Submitting…' : 'Apply now'}
          </Button>
        </form>
      )}
    </div>
  );
}