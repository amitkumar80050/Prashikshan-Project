import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  MessageSquare,
  X,
} from 'lucide-react';
import { useGetComplaintsQuery, useResolveComplaintMutation } from './adminApi';
import DataTable from './components/DataTable';
import AdminNav from './components/AdminNav';

export default function ReportsComplaintsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [resolveModal, setResolveModal] = useState({ open: false, item: null, action: 'resolved' });
  const [resolutionNote, setResolutionNote] = useState('');

  const { data, isLoading } = useGetComplaintsQuery({
    page,
    limit: 15,
    status: statusFilter || undefined,
  });

  const [resolveComplaint, { isLoading: isResolving }] = useResolveComplaintMutation();

  const handleOpenResolve = (item, action) => {
    setResolveModal({ open: true, item, action });
    setResolutionNote('');
  };

  const handleConfirmResolve = async () => {
    if (!resolveModal.item) return;
    try {
      await resolveComplaint({
        id: resolveModal.item._id,
        status: resolveModal.action,
        resolutionNote,
      }).unwrap();
      setResolveModal({ open: false, item: null, action: 'resolved' });
    } catch (err) {
      console.error('Failed to resolve complaint:', err);
    }
  };

  const columns = [
    {
      key: 'subject',
      label: 'Grievance / Subject',
      render: (row) => (
        <div>
          <p className="font-semibold text-ink-900 dark:text-white">{row.subject || 'Content Flag'}</p>
          <p className="line-clamp-1 text-xs text-ink-500 dark:text-ink-400">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => (
        <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium capitalize text-ink-700 dark:bg-ink-800 dark:text-ink-300">
          {row.category || 'general'}
        </span>
      ),
    },
    {
      key: 'complainant',
      label: 'Complainant',
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-ink-800 dark:text-ink-200">
            {row.complainant?.firstName
              ? `${row.complainant.firstName} ${row.complainant.lastName || ''}`
              : row.reporter?.firstName
              ? `${row.reporter.firstName} ${row.reporter.lastName || ''}`
              : 'Anonymous / System'}
          </p>
          <p className="text-ink-400">{row.complainant?.email || row.reporter?.email || '—'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const isResolved = row.status === 'resolved';
        const isDismissed = row.status === 'dismissed';
        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
              isResolved
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                : isDismissed
                ? 'bg-ink-200 text-ink-700 dark:bg-ink-800 dark:text-ink-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
            }`}
          >
            {row.status || 'pending'}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Reported At',
      render: (row) => (
        <span className="text-xs text-ink-500">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Governance Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.status === 'pending' ? (
            <>
              <button
                type="button"
                onClick={() => handleOpenResolve(row, 'resolved')}
                className="inline-flex items-center gap-1 rounded-card bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 size={12} />
                <span>Resolve</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenResolve(row, 'dismissed')}
                className="inline-flex items-center gap-1 rounded-card border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-700 hover:bg-ink-100 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                <XCircle size={12} />
                <span>Dismiss</span>
              </button>
            </>
          ) : (
            <span className="text-xs text-ink-400">
              Resolved: {row.resolutionNote || 'No notes'}
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminNav />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
            Reports & Complaints Oversight
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Audit user complaints, harassment reports, and content violations across Prashikshan.
          </p>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-ink-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-800 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        meta={data?.meta}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No reports or complaints recorded for this filter."
      />

      {/* Resolution Modal */}
      {resolveModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-card border border-ink-100 bg-white p-6 shadow-2xl dark:border-ink-800 dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h3 className="font-semibold text-ink-900 dark:text-white">
                {resolveModal.action === 'resolved' ? 'Resolve Complaint' : 'Dismiss Complaint'}
              </h3>
              <button
                type="button"
                onClick={() => setResolveModal({ open: false, item: null, action: 'resolved' })}
                className="text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="my-4 space-y-3">
              <p className="text-xs text-ink-600 dark:text-ink-400">
                Grievance: <strong>{resolveModal.item?.subject}</strong>
              </p>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-700 dark:text-ink-300">
                  Resolution Notes (Attributable to your Admin account in Audit Log)
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail actions taken, edge fixes, warnings issued, or dismissal rationale..."
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  className="w-full rounded-card border border-ink-200 bg-white p-2.5 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResolveModal({ open: false, item: null, action: 'resolved' })}
                className="rounded-card border border-ink-200 px-4 py-2 text-xs font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResolving}
                onClick={handleConfirmResolve}
                className="rounded-card bg-accent-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-accent-700 disabled:opacity-50"
              >
                {isResolving ? 'Submitting...' : 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
