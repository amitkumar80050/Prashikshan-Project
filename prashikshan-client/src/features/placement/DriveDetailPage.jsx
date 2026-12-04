import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Plus,
  Sparkles,
  Users,
  Award,
  BarChart3,
  X,
} from 'lucide-react';
import {
  useGetDriveByIdQuery,
  useUpdateDriveMutation,
  useAttachDriveCompanyMutation,
  useGetDriveStatsQuery,
  useGetDriveAiInsightsMutation,
} from './placementApi';
import StatsCard from '../../components/placement/StatsCard';
import Toast from '../../components/Toast';

export default function DriveDetailPage() {
  const { id } = useParams();
  const { data: drive, isLoading } = useGetDriveByIdQuery(id);
  const { data: stats } = useGetDriveStatsQuery(id);
  const [updateDrive] = useUpdateDriveMutation();
  const [attachCompany, { isLoading: attaching }] = useAttachDriveCompanyMutation();
  const [fetchInsights, { data: aiInsights, isLoading: loadingInsights }] = useGetDriveAiInsightsMutation();

  const [showAttach, setShowAttach] = useState(false);
  const [toast, setToast] = useState(null);
  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    roleTitle: '',
    ctcLpa: 8.5,
    openings: 5,
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />;
  }

  if (!drive) {
    return (
      <div className="rounded-2xl border border-ink-200 bg-white p-8 text-center dark:border-ink-800 dark:bg-ink-900">
        <p className="text-sm text-ink-500">Placement drive not found.</p>
        <Link to="/placement/drives" className="mt-3 inline-block text-xs font-semibold text-primary-600 underline">
          Back to Drives
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (status) => {
    try {
      await updateDrive({ id, status }).unwrap();
      setToast({ message: `Drive status updated to "${status}"`, type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Status update failed', type: 'error' });
    }
  };

  const handleAttachCompany = async (e) => {
    e.preventDefault();
    try {
      await attachCompany({ id, ...companyForm }).unwrap();
      setShowAttach(false);
      setCompanyForm({ companyName: '', roleTitle: '', ctcLpa: 8.5, openings: 5 });
      setToast({ message: 'Partner company & role attached to drive', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Failed to attach company', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/placement/drives" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-primary-600">
            <ArrowLeft size={14} /> All Placement Drives
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">{drive.title}</h1>
          <p className="mt-1 text-sm text-ink-500">
            Cycle {drive.academicYear} · {drive.mode} · {drive.venue}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['draft', 'upcoming', 'live', 'closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleStatusChange(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                drive.status === st
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'border border-ink-200 bg-white text-ink-600 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Navigation Strip across the 7 Placement Views */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-ink-200/80 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
        {[
          { label: 'Eligible Students', to: `/placement/students?driveId=${id}`, icon: Users },
          { label: 'Applications & Shortlist', to: `/placement/applications?driveId=${id}`, icon: CheckCircle2 },
          { label: 'Interviews', to: `/placement/interviews?driveId=${id}`, icon: CalendarDays },
          { label: 'Offers & Selections', to: `/placement/offers?driveId=${id}`, icon: Award },
          { label: 'Reports & Export', to: `/placement/reports?driveId=${id}`, icon: BarChart3 },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-100 bg-ink-50/70 px-3.5 py-2 text-xs font-semibold text-ink-700 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 dark:border-ink-800 dark:bg-ink-800 dark:text-ink-200"
          >
            <item.icon size={14} /> {item.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Eligible Cohort" value={stats?.eligibleStudents ?? 0} subtitle={`${stats?.participationRate ?? 0}% participation`} icon={Users} tone="primary" />
        <StatsCard label="Applications" value={stats?.totalApplications ?? 0} subtitle={`${stats?.shortlistedCount ?? 0} shortlisted`} icon={CheckCircle2} tone="amber" />
        <StatsCard label="Offers Released" value={stats?.offersReleased ?? 0} subtitle={`${stats?.offersAccepted ?? 0} accepted`} icon={Award} tone="emerald" />
        <StatsCard label="Highest CTC" value={`${stats?.highestCtc ?? 0} LPA`} subtitle={`Avg: ${stats?.averageCtc ?? 0} LPA`} icon={BarChart3} tone="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Attached Companies */}
        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between border-b border-ink-100 pb-4 dark:border-ink-800">
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-primary-600" />
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
                Participating Companies & Roles
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAttach(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
            >
              <Plus size={14} /> Register Company
            </button>
          </div>

          {(drive.attachedCompanies || []).length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400">
              No companies attached to this drive yet. Click "Register Company" to add partner employers.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-ink-100 dark:divide-ink-800">
              {drive.attachedCompanies.map((c, idx) => (
                <div key={c._id || idx} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white">{c.companyName}</p>
                    <p className="text-xs text-ink-500">{c.roleTitle} · {c.openings} openings</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {c.ctcLpa} LPA
                    </span>
                    <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Drive Insights */}
        <div className="rounded-2xl border border-primary-200/80 bg-gradient-to-br from-primary-50/70 via-white to-indigo-50/40 p-5 shadow-sm dark:border-primary-900/50 dark:from-primary-950/30 dark:via-ink-900 dark:to-ink-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-primary-600" />
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">
                AI Drive Readiness Insights
              </h2>
            </div>
            <button
              type="button"
              disabled={loadingInsights}
              onClick={() => fetchInsights(id)}
              className="rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {loadingInsights ? 'Analyzing...' : 'Generate Insights'}
            </button>
          </div>

          {aiInsights ? (
            <div className="mt-4 space-y-3 text-sm">
              <p className="leading-relaxed text-ink-700 dark:text-ink-200">{aiInsights.executiveSummary}</p>
              <div className="flex items-center justify-between rounded-xl bg-white/80 p-3 text-xs dark:bg-ink-800/60">
                <span className="text-ink-500">Predicted Conversion Ratio</span>
                <span className="font-bold text-primary-600">{aiInsights.predictedConversionRatio}%</span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Skill Readiness Gaps</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(aiInsights.readinessGaps || []).map((gap) => (
                    <span key={gap} className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                      {gap}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs leading-relaxed text-ink-500">
              Run AI Drive Insights to evaluate cohort skill distribution against attached roles, highlight readiness gaps, and forecast conversion ratios.
            </p>
          )}
        </div>
      </div>

      {showAttach && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">Register Partner Company</h3>
              <button type="button" onClick={() => setShowAttach(false)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAttachCompany} className="mt-4 space-y-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Company Name *</span>
                <input
                  required
                  value={companyForm.companyName}
                  onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })}
                  placeholder="e.g. Infosys, TCS, Razorpay"
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Role Title *</span>
                <input
                  required
                  value={companyForm.roleTitle}
                  onChange={(e) => setCompanyForm({ ...companyForm, roleTitle: e.target.value })}
                  placeholder="e.g. Software Engineer"
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Package (LPA)</span>
                  <input
                    type="number"
                    step="0.5"
                    value={companyForm.ctcLpa}
                    onChange={(e) => setCompanyForm({ ...companyForm, ctcLpa: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Openings</span>
                  <input
                    type="number"
                    min="1"
                    value={companyForm.openings}
                    onChange={(e) => setCompanyForm({ ...companyForm, openings: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={attaching}
                className="mt-2 w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {attaching ? 'Registering...' : 'Attach Company to Drive'}
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
