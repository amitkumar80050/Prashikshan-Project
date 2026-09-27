import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetJobQuery, useApplyToJobMutation } from './jobApi';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';

export default function JobDetailPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { data: job, isLoading } = useGetJobQuery(jobId);
  const [applyToJob, { isLoading: isApplying, isSuccess, error }] = useApplyToJobMutation();
  const [resumeSnapshotUrl, setResumeSnapshotUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  if (isLoading) return <p className="text-ink-500">Loading…</p>;
  if (!job) return null;

  const handleApply = async (e) => {
    e.preventDefault();
    await applyToJob({ jobId, resumeSnapshotUrl, coverLetter });
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">{job.title}</h1>
        <StatusBadge status={job.status} />
      </div>
      <p className="mb-4 text-ink-500">{job.companyId?.name}</p>
      <p className="mb-6 whitespace-pre-line text-ink-700">{job.description}</p>

      <div className="mb-6 flex flex-wrap gap-2">
        {(job.skillsRequired || []).map((skill) => (
          <span key={skill} className="rounded-full bg-ink-50 px-2.5 py-0.5 text-xs text-ink-700">
            {skill}
          </span>
        ))}
      </div>

      {job.eligibility?.minCgpa > 0 && (
        <p className="mb-6 text-sm text-ink-500">Minimum CGPA required: {job.eligibility.minCgpa}</p>
      )}

      {isSuccess ? (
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
            placeholder="Link to your uploaded resume"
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
          {error && <p className="text-sm text-red-600">{error.data?.message || 'Could not submit application.'}</p>}
          <Button type="submit" variant="accent" disabled={isApplying}>
            {isApplying ? 'Submitting…' : 'Apply now'}
          </Button>
        </form>
      )}
    </div>
  );
}