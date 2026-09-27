import { useGetApplicationsForJobQuery, useRespondToOfferMutation } from './jobApi';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

/**
 * Note: student-scoped "my applications" reuses the same underlying
 * Application collection; if your job.routes.js doesn't expose a
 * dedicated /jobs/applications/mine endpoint yet, add one mirroring
 * the internships module's GET /internships/applications/mine pattern
 * (Application.find({ studentId: req.user.studentProfileId })) and
 * point this component's data fetch at it. For now this assumes that
 * route exists at the same path shape.
 */
export default function MyJobApplicationsPage() {
  const { data, isLoading } = useGetApplicationsForJobQuery({ jobId: 'mine' }, { skip: false });
  const [respondToOffer, { isLoading: isResponding }] = useRespondToOfferMutation();

  if (isLoading) return <p className="text-ink-500">Loading your applications…</p>;

  const applications = data?.items || [];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">My Job Applications</h1>
      <div className="space-y-3">
        {applications.map((app) => (
          <div key={app._id} className="rounded-card border border-ink-100 bg-paper p-4 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-ink-900">{app.jobId?.title}</p>
                <p className="text-sm text-ink-500">{app.jobId?.companyId?.name}</p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            {app.status === 'offered' && (
              <div className="mt-3 flex gap-2 border-t border-ink-100 pt-3">
                <p className="mr-auto text-sm text-ink-700">
                  Offer: ₹{app.offerDetails?.salary?.toLocaleString()} · Joining{' '}
                  {app.offerDetails?.joiningDate ? new Date(app.offerDetails.joiningDate).toLocaleDateString() : '—'}
                </p>
                <Button
                  variant="accent"
                  disabled={isResponding}
                  onClick={() => respondToOffer({ applicationId: app._id, response: 'accept' })}
                >
                  Accept
                </Button>
                <Button
                  variant="ghost"
                  disabled={isResponding}
                  onClick={() => respondToOffer({ applicationId: app._id, response: 'decline' })}
                >
                  Decline
                </Button>
              </div>
            )}
          </div>
        ))}
        {applications.length === 0 && <p className="text-ink-500">You haven't applied to any jobs yet.</p>}
      </div>
    </div>
  );
}