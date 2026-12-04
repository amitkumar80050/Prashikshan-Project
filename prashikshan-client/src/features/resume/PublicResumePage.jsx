import { useParams } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useGetPublicResumeQuery } from './resumeApi';
import ResumePreview from '../../components/resume/ResumePreview';
import { SkeletonText } from '../../components/ui/Skeleton';

export default function PublicResumePage() {
  const { shareToken } = useParams();
  const { data, isLoading, isError, error } = useGetPublicResumeQuery(shareToken);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <SkeletonText lines={10} />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert size={36} className="mx-auto text-red-500" />
        <h1 className="mt-3 text-lg font-bold text-ink-900">Resume Unavailable</h1>
        <p className="mt-1 text-sm text-ink-500">
          {error?.data?.message || 'This resume is private or the share link has been revoked.'}
        </p>
      </div>
    );
  }

  const resume = data.data;

  return (
    <div className="min-h-screen bg-ink-50 py-8 px-4">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-center justify-between text-xs text-ink-500">
          <span>Shared via Prashikshan · Read-only Recruiter View</span>
          <span>Updated {new Date(resume.updatedAt).toLocaleDateString()}</span>
        </div>
        <ResumePreview sections={resume.sections} templateId={resume.templateId} />
      </div>
    </div>
  );
}
