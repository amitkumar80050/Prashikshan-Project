import { Link } from 'react-router-dom';
import { useListInternshipsQuery, usePublishInternshipMutation, useCloseInternshipMutation } from '../../internships/internshipsApi';
import Button from '../../../components/Button';
import StatusBadge from '../../../components/StatusBadge';
import { SkeletonTable } from '../../../components/ui/Skeleton';

export default function InternshipManagePage() {
  const { data, isLoading } = useListInternshipsQuery({ status: '' }); // company's own postings — server scopes by postedBy via a "mine" filter if added; for now shows all published+draft the API returns for this actor
  const [publish] = usePublishInternshipMutation();
  const [close] = useCloseInternshipMutation();

  if (isLoading) return <SkeletonTable rows={5} cols={5} />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Internship Postings</h1>
        <Link to="/company/internships/new">
          <Button variant="accent">+ New posting</Button>
        </Link>
      </div>

      <div className="space-y-3">
        {data?.data.map((posting) => (
          <div key={posting._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
            <div>
              <p className="font-medium">{posting.title}</p>
              <p className="text-xs text-ink-400">{posting.applicantCount} applicants · deadline {new Date(posting.applicationDeadline).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={posting.status} />
              <Link to={`/company/internships/${posting._id}/applicants`} className="text-xs font-medium hover:underline">
                View applicants
              </Link>
              {posting.status === 'draft' && (
                <button onClick={() => publish(posting._id)} className="text-xs text-accent-600 hover:underline">Publish</button>
              )}
              {posting.status === 'published' && (
                <button onClick={() => close(posting._id)} className="text-xs text-red-600 hover:underline">Close</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}