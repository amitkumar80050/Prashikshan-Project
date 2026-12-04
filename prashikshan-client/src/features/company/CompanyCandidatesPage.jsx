import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import {
  useListCompanyCandidatesQuery,
  useUpdateCompanyCandidateStageMutation,
} from './companyApi';
import CandidatePipeline from '../../components/company/CandidatePipeline';
import Toast from '../../components/Toast';

export default function CompanyCandidatesPage() {
  const { user } = useAuth();
  const companyId = user?.company;
  const [statusFilter, setStatusFilter] = useState('all');
  const [toast, setToast] = useState(null);

  const { data: candidates = [] } = useListCompanyCandidatesQuery(
    { id: companyId, status: statusFilter },
    { skip: !companyId }
  );
  const [updateStage] = useUpdateCompanyCandidateStageMutation();

  const handleStageChange = async (applicationId, status) => {
    try {
      await updateStage({ id: companyId, applicationId, status }).unwrap();
      setToast({ message: `Candidate moved to "${status}"`, type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not update stage', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Applicant Pipeline & AI Match</h1>
          <p className="mt-1 text-sm text-ink-500">
            Review cross-role applicants with AI match evidence and advance candidates through hiring stages.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'applied', 'shortlisted', 'interviewing', 'offered', 'hired'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-primary-600 text-white'
                  : 'border border-ink-200 bg-white text-ink-600 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <CandidatePipeline candidates={candidates} onStageChange={handleStageChange} />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
