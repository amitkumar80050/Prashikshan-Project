import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search, XCircle } from 'lucide-react';
import {
  useListDrivesQuery,
  useListDriveApplicationsQuery,
  useShortlistDriveApplicationsMutation,
} from './placementApi';
import CandidateTable from '../../components/placement/CandidateTable';
import Toast from '../../components/Toast';

const STAGES = ['all', 'applied', 'shortlisted', 'aptitude', 'technical', 'hr', 'selected', 'offered', 'rejected'];

export default function DriveApplicationsPage() {
  const [searchParams] = useSearchParams();
  const { data: drives = [] } = useListDrivesQuery();
  const [driveId, setDriveId] = useState(searchParams.get('driveId') || '');
  const [stage, setStage] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!driveId && drives.length > 0) setDriveId(drives[0]._id);
  }, [drives, driveId]);

  const { data: applications = [] } = useListDriveApplicationsQuery(
    { id: driveId, stage, search },
    { skip: !driveId }
  );
  const [updateStage, { isLoading: updating }] = useShortlistDriveApplicationsMutation();

  const rows = applications.map((app) => {
    const s = app.studentId;
    return {
      _id: app._id,
      studentId: s?._id,
      name: s?.user?.name || `${s?.user?.firstName || ''} ${s?.user?.lastName || ''}`.trim() || 'Candidate',
      email: s?.user?.email || '',
      enrollmentNumber: s?.enrollmentNumber || '',
      department: s?.department || 'General',
      cgpa: s?.cgpa || 0,
      statusLabel: app.stage,
      badgeClass:
        app.stage === 'rejected'
          ? 'bg-rose-100 text-rose-700'
          : ['selected', 'offered'].includes(app.stage)
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-primary-100 text-primary-700',
      subtext: app.roleTitle,
    };
  });

  const handleBulkStage = async (targetStage) => {
    if (selectedIds.length === 0) return;
    try {
      await updateStage({ id: driveId, applicationIds: selectedIds, stage: targetStage }).unwrap();
      setSelectedIds([]);
      setToast({ message: `Moved ${selectedIds.length} candidate(s) to "${targetStage}"`, type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Stage transition blocked', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Drive Applications & Shortlisting</h1>
          <p className="mt-1 text-sm text-ink-500">Multi-select candidates to advance them through evaluation rounds.</p>
        </div>
        <select
          value={driveId}
          onChange={(e) => {
            setDriveId(e.target.value);
            setSelectedIds([]);
          }}
          className="rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
        >
          {drives.map((d) => (
            <option key={d._id} value={d._id}>{d.title}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name, email, or roll no..."
            className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-ink-800 dark:bg-ink-900 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStage(st)}
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                stage === st
                  ? 'bg-primary-600 text-white'
                  : 'border border-ink-200 bg-white text-ink-600 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50/70 px-4 py-3 dark:border-primary-900 dark:bg-primary-950/30">
          <span className="text-xs font-bold text-primary-700 dark:text-primary-300">
            {selectedIds.length} candidate(s) selected
          </span>
          <div className="flex flex-wrap gap-2">
            {['shortlisted', 'aptitude', 'technical', 'hr', 'selected'].map((nextStage) => (
              <button
                key={nextStage}
                type="button"
                disabled={updating}
                onClick={() => handleBulkStage(nextStage)}
                className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold capitalize text-white hover:bg-primary-700"
              >
                <CheckCircle2 size={12} /> Move to {nextStage}
              </button>
            ))}
            <button
              type="button"
              disabled={updating}
              onClick={() => handleBulkStage('rejected')}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <XCircle size={12} /> Reject
            </button>
          </div>
        </div>
      )}

      <CandidateTable
        rows={rows}
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
        }
        onToggleAll={() =>
          setSelectedIds((prev) => (prev.length === rows.length ? [] : rows.map((r) => r._id)))
        }
        emptyMessage="No applications found for this drive."
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
