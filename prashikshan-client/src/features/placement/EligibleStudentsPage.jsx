import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, UserPlus, X } from 'lucide-react';
import {
  useListDrivesQuery,
  useEvaluateEligibilityMutation,
  useOverrideEligibilityMutation,
  useEnrollDriveApplicationMutation,
} from './placementApi';
import EligibilityFilter from '../../components/placement/EligibilityFilter';
import CandidateTable from '../../components/placement/CandidateTable';
import Toast from '../../components/Toast';

export default function EligibleStudentsPage() {
  const [searchParams] = useSearchParams();
  const { data: drives = [] } = useListDrivesQuery();
  const [driveId, setDriveId] = useState(searchParams.get('driveId') || '');
  const [rules, setRules] = useState({ minCgpa: 6.0, maxBacklogs: 0, placementPolicy: 'single_offer', allowedBranches: [] });
  const [overrideTarget, setOverrideTarget] = useState(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [toast, setToast] = useState(null);

  const [evaluate, { data: evalResult, isLoading: evaluating }] = useEvaluateEligibilityMutation();
  const [overrideEligibility, { isLoading: overriding }] = useOverrideEligibilityMutation();
  const [enrollStudent] = useEnrollDriveApplicationMutation();

  useEffect(() => {
    if (!driveId && drives.length > 0) {
      setDriveId(drives[0]._id);
      if (drives[0].eligibilityRules) setRules(drives[0].eligibilityRules);
    }
  }, [drives, driveId]);

  useEffect(() => {
    if (driveId) {
      evaluate({ id: driveId });
    }
  }, [driveId, evaluate]);

  const handleEvaluate = async (customRules) => {
    if (!driveId) return;
    try {
      await evaluate({ id: driveId, eligibilityRules: customRules }).unwrap();
      setToast({ message: 'Eligibility evaluated deterministically', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Evaluation failed', type: 'error' });
    }
  };

  const handleOverrideSubmit = async (e) => {
    e.preventDefault();
    try {
      await overrideEligibility({
        id: driveId,
        studentId: overrideTarget.studentId,
        eligible: !overrideTarget.eligible,
        reason: overrideReason,
      }).unwrap();
      setOverrideTarget(null);
      setOverrideReason('');
      evaluate({ id: driveId, eligibilityRules: rules });
      setToast({ message: 'Eligibility override recorded in audit log', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Override failed', type: 'error' });
    }
  };

  const handleEnroll = async (row) => {
    try {
      await enrollStudent({ id: driveId, studentId: row.studentId }).unwrap();
      setToast({ message: `${row.name} enrolled in placement drive`, type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not enroll student', type: 'error' });
    }
  };

  const rows = (evalResult?.students || []).map((s) => ({
    ...s,
    statusLabel: s.overridden ? `${s.eligible ? 'Eligible' : 'Ineligible'} (Overridden)` : s.eligible ? 'Eligible' : 'Ineligible',
    badgeClass: s.eligible
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    subtext: s.overridden ? `Override: ${s.overrideReason}` : s.reasons?.join(' · '),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Eligible Students & Rules</h1>
          <p className="mt-1 text-sm text-ink-500">
            Deterministic cohort evaluation with transparent pass/fail reasons and audited manual overrides.
          </p>
        </div>
        <select
          value={driveId}
          onChange={(e) => setDriveId(e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
        >
          {drives.map((d) => (
            <option key={d._id} value={d._id}>{d.title}</option>
          ))}
        </select>
      </div>

      <EligibilityFilter rules={rules} onChange={setRules} onEvaluate={handleEvaluate} loading={evaluating} />

      {evalResult?.summary && (
        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <span className="rounded-xl bg-ink-100 px-3 py-1.5 text-ink-700 dark:bg-ink-800 dark:text-ink-200">
            Total Cohort: {evalResult.summary.totalStudents}
          </span>
          <span className="rounded-xl bg-emerald-100 px-3 py-1.5 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            Eligible: {evalResult.summary.eligibleCount}
          </span>
          <span className="rounded-xl bg-rose-100 px-3 py-1.5 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            Ineligible: {evalResult.summary.ineligibleCount}
          </span>
        </div>
      )}

      <CandidateTable
        rows={rows}
        emptyMessage="No students found in this college cohort."
        renderActions={(row) => (
          <div className="inline-flex items-center gap-2">
            {row.eligible && (
              <button
                type="button"
                onClick={() => handleEnroll(row)}
                className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-primary-700"
              >
                <UserPlus size={12} /> Enroll
              </button>
            )}
            <button
              type="button"
              onClick={() => setOverrideTarget(row)}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2.5 py-1 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
            >
              <ShieldCheck size={12} /> Override
            </button>
          </div>
        )}
      />

      {overrideTarget && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-md bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-4 dark:border-ink-800">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">Audited Eligibility Override</h2>
              <button type="button" onClick={() => setOverrideTarget(null)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleOverrideSubmit} className="mt-5 space-y-4">
              <p className="text-sm text-ink-600 dark:text-ink-300">
                Changing eligibility for <strong>{overrideTarget.name}</strong> from{' '}
                <strong>{overrideTarget.eligible ? 'Eligible' : 'Ineligible'}</strong> to{' '}
                <strong>{!overrideTarget.eligible ? 'Eligible' : 'Ineligible'}</strong>.
              </p>
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Justification Reason (Logged Immutably) *</span>
                <textarea
                  required
                  rows={4}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Provide official placement committee justification..."
                  className="mt-1.5 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <button
                type="submit"
                disabled={overriding}
                className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
              >
                {overriding ? 'Recording Override...' : 'Confirm Audited Override'}
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
