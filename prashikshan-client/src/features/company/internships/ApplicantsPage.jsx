import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import {
  useListApplicationsForPostingQuery,
  useUpdateApplicationStatusMutation,
  useIssueOfferMutation,
} from '../../internships/internshipsApi';
import StatusBadge from '../../../components/StatusBadge';
import Button from '../../../components/Button';
import { SkeletonTable } from '../../../components/ui/Skeleton';

const NEXT_STATUS = {
  applied: ['shortlisted', 'rejected'],
  shortlisted: ['interviewing', 'rejected'],
  interviewing: ['offer', 'rejected'],
  offered: [],
  selected: [],
  rejected: [],
  ongoing: [],
  completed: [],
  withdrawn: [],
};

const FILTER_TABS = ['all', 'applied', 'shortlisted', 'interviewing', 'offered', 'selected', 'rejected', 'ongoing', 'completed'];

export default function ApplicantsPage() {
  const { id } = useParams();
  const { data, isLoading } = useListApplicationsForPostingQuery({ id });
  const [updateStatus] = useUpdateApplicationStatusMutation();
  const [issueOffer, { isLoading: issuingOffer }] = useIssueOfferMutation();

  const [activeTab, setActiveTab] = useState('all');
  const [offerModalFor, setOfferModalFor] = useState(null);
  const [offerForm, setOfferForm] = useState({ position: '', startDate: '', joiningDeadline: '' });

  const applications = data?.data || [];

  const counts = useMemo(() => {
    const c = { all: applications.length };
    applications.forEach((a) => {
      c[a.status] = (c[a.status] || 0) + 1;
    });
    return c;
  }, [applications]);

  const filtered = activeTab === 'all' ? applications : applications.filter((a) => a.status === activeTab);

  const handleIssueOffer = async () => {
    await issueOffer({ applicationId: offerModalFor, ...offerForm }).unwrap();
    setOfferModalFor(null);
    setOfferForm({ position: '', startDate: '', joiningDeadline: '' });
  };

  if (isLoading) return <SkeletonTable rows={5} cols={4} />;

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Applicants</h1>

      <div className="mb-4 flex flex-wrap gap-2 border-b border-ink-100 pb-3 dark:border-ink-800">
        {FILTER_TABS.filter((tab) => tab === 'all' || counts[tab]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                : 'bg-ink-100 text-ink-500 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-400'
            }`}
          >
            {tab} {counts[tab] ? `(${counts[tab]})` : ''}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-ink-400">No applicants in this stage yet.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div
              key={app._id}
              className="flex flex-col gap-3 rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">
                  {app.student?.user?.firstName} {app.student?.user?.lastName}
                </p>
                <p className="text-xs text-ink-400">{app.student?.user?.email}</p>
                {app.resumeUrl && (
                  <a  
                    href={app.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex items-center gap-1 text-xs font-medium text-accent-600 hover:underline"
                  >
                    <FileText size={12} /> View resume
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={app.status} />
                {(NEXT_STATUS[app.status] || []).map((next) =>
                  next === 'offer' ? (
                    <button
                      key={next}
                      onClick={() => setOfferModalFor(app._id)}
                      className="text-xs font-medium text-accent-600 hover:underline"
                    >
                      Issue offer
                    </button>
                  ) : (
                    <button
                      key={next}
                      onClick={() => updateStatus({ applicationId: app._id, status: next })}
                      className="text-xs font-medium text-accent-600 hover:underline capitalize"
                    >
                      Mark {next}
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {offerModalFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-card bg-white p-4 dark:bg-ink-900">
            <h3 className="mb-3 text-sm font-semibold">Issue offer letter</h3>
            <div className="space-y-3">
              <input
                placeholder="Position"
                value={offerForm.position}
                onChange={(e) => setOfferForm((f) => ({ ...f, position: e.target.value }))}
                className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-800"
              />
              <div>
                <label className="mb-1 block text-xs text-ink-400">Start date</label>
                <input
                  type="date"
                  value={offerForm.startDate}
                  onChange={(e) => setOfferForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-400">Student must respond by</label>
                <input
                  type="date"
                  value={offerForm.joiningDeadline}
                  onChange={(e) => setOfferForm((f) => ({ ...f, joiningDeadline: e.target.value }))}
                  className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-800"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setOfferModalFor(null)} className="text-sm text-ink-500">
                  Cancel
                </button>
                <Button variant="accent" disabled={issuingOffer} onClick={handleIssueOffer}>
                  {issuingOffer ? 'Issuing…' : 'Issue offer'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
