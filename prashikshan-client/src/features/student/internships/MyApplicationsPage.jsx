import { Link } from 'react-router-dom';
import { useListMyApplicationsQuery, useWithdrawApplicationMutation } from '../../internships/internshipsApi';
import StatusBadge from '../../../components/StatusBadge';
import { SkeletonTable } from '../../../components/ui/Skeleton';

export default function MyApplicationsPage() {
  const { data, isLoading } = useListMyApplicationsQuery();
  const [withdraw] = useWithdrawApplicationMutation();

  if (isLoading) return <SkeletonTable rows={5} cols={4} />;
  const applications = data?.data || [];

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">My Applications</h1>

      {applications.length === 0 && <p className="text-sm text-ink-400">You haven't applied to any internships yet.</p>}

      <div className="space-y-3">
        {applications.map((app) => (
          <div
            key={app._id}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900"
          >
            <div>
              <Link to={`/student/applications/${app._id}`} className="font-medium hover:underline">
                {app.internship?.title}
              </Link>
              <p className="text-xs text-ink-400">Applied {new Date(app.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={app.status} />
              {['applied', 'shortlisted', 'interviewing'].includes(app.status) && (
                <button
                  onClick={() => withdraw(app._id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Withdraw
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}