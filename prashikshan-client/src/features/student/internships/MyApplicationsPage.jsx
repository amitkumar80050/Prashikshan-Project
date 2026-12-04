import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, ExternalLink, X } from 'lucide-react';
import { useListMyApplicationsQuery, useWithdrawApplicationMutation } from '../../internships/internshipsApi';
import ApplicationTable from '../../../components/student/ApplicationTable';
import Timeline from '../../../components/student/Timeline';
import StatusBadge from '../../../components/StatusBadge';
import Toast from '../../../components/ui/Toast';

const FILTERS = ['all', 'applied', 'shortlisted', 'interviewing', 'offered', 'rejected', 'completed'];

export default function MyApplicationsPage() {
  const { data, isLoading } = useListMyApplicationsQuery();
  const [withdraw] = useWithdrawApplicationMutation();
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const applications = data?.data || [];

  const counts = useMemo(() => {
    const next = { all: applications.length };
    applications.forEach((application) => {
      next[application.status] = (next[application.status] || 0) + 1;
    });
    return next;
  }, [applications]);

  const handleWithdraw = async (id) => {
    try {
      await withdraw(id).unwrap();
      setToastMsg({ type: 'success', message: 'Application withdrawn' });
      if (selectedApp?._id === id) setSelectedApp(null);
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not withdraw application' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-white to-cyan-50 p-5 dark:from-amber-950/20 dark:via-ink-900 dark:to-cyan-950/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-ink-400">career pipeline</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink-900 dark:text-white">My Applications</h1>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm sm:min-w-[300px]">
            <div className="rounded-card border border-ink-100 bg-white p-3 text-center dark:border-ink-800 dark:bg-ink-900">
              <div className="text-xl font-semibold">{applications.length}</div>
              <div className="text-[11px] text-ink-400">total</div>
            </div>
            <div className="rounded-card border border-ink-100 bg-white p-3 text-center dark:border-ink-800 dark:bg-ink-900">
              <div className="text-xl font-semibold">{counts.shortlisted || 0}</div>
              <div className="text-[11px] text-ink-400">shortlisted</div>
            </div>
            <div className="rounded-card border border-ink-100 bg-white p-3 text-center dark:border-ink-800 dark:bg-ink-900">
              <div className="text-xl font-semibold">{counts.offered || 0}</div>
              <div className="text-[11px] text-ink-400">offers</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatusFilter(filter)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${
              statusFilter === filter
                ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                : 'bg-ink-100 text-ink-500 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
            }`}
          >
            {filter} {filter === 'all' ? `(${counts.all || 0})` : `(${counts[filter] || 0})`}
          </button>
        ))}
      </div>

      <ApplicationTable
        applications={applications}
        statusFilter={statusFilter}
        isLoading={isLoading}
        onSelectRow={(app) => setSelectedApp(app)}
        onWithdraw={handleWithdraw}
      />

      {/* Detail Inspection Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-ink-100 pb-4 dark:border-ink-800">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-primary-600 dark:text-primary-400">
                  <Briefcase size={14} />
                  {selectedApp.company?.name || selectedApp.internship?.company?.name || 'Organization'}
                </div>
                <h2 className="mt-1 text-lg font-bold text-ink-900 dark:text-white">
                  {selectedApp.internship?.title || selectedApp.title || 'Application Details'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close application drawer"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/70 p-4 dark:border-ink-800 dark:bg-ink-950/40">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-ink-400">Current Stage</p>
                  <div className="mt-1">
                    <StatusBadge status={selectedApp.status} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-ink-400">Applied On</p>
                  <p className="mt-1 text-xs font-semibold text-ink-800 dark:text-ink-200">
                    {new Date(selectedApp.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-white">
                  Stage History
                </h3>
                <Timeline
                  variant="compact"
                  items={
                    (selectedApp.statusHistory && selectedApp.statusHistory.length > 0
                      ? selectedApp.statusHistory
                      : [{ status: selectedApp.status, updatedAt: selectedApp.updatedAt || selectedApp.createdAt }]
                    ).map((entry, idx) => ({
                      id: entry._id || idx,
                      title: String(entry.status || selectedApp.status).replaceAll('_', ' ').toUpperCase(),
                      subtitle: entry.note || 'Application stage updated',
                      date: entry.updatedAt ? new Date(entry.updatedAt).toLocaleDateString() : undefined,
                      status: idx === 0 ? 'active' : 'completed',
                    }))
                  }
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-4 dark:border-ink-800">
                <Link
                  to={`/student/applications/${selectedApp._id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
                >
                  Open full tracker <ArrowRight size={13} /> <ExternalLink size={12} />
                </Link>
                {['applied', 'shortlisted', 'interviewing'].includes(selectedApp.status) && (
                  <button
                    type="button"
                    onClick={() => handleWithdraw(selectedApp._id)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
                  >
                    Withdraw Application
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}
    </div>
  );
}
