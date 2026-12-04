import { Download, Printer, Sparkles } from 'lucide-react';
import AdminNav from './components/AdminNav';
import { useGetAdminPlatformReportsQuery, useGetAiTriageSummaryMutation } from './adminApi';

export default function AdminReportsPage() {
  const { data: report, isLoading } = useGetAdminPlatformReportsQuery();
  const [runTriage, { data: triage, isLoading: triaging }] = useGetAiTriageSummaryMutation();

  const overview = report?.overview || {};
  const modules = report?.modules || {};

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', overview.totalUsers || 0],
      ['Total Colleges', overview.totalColleges || 0],
      ['Total Companies', overview.totalCompanies || 0],
      ['Total Courses', modules.totalCourses || 0],
      ['Total Jobs', modules.totalJobs || 0],
      ['Total Internships', modules.totalInternships || 0],
      ['Total Placement Drives', modules.totalDrives || 0],
      ['Total Offers', modules.totalOffers || 0],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `platform-governance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <AdminNav />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Platform Analytics & Executive Reports</h1>
          <p className="mt-1 text-sm text-ink-500">
            Cross-module operational metrics across users, colleges, companies, placements, and training.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={triaging}
            onClick={() => runTriage()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700"
          >
            <Sparkles size={14} /> {triaging ? 'Generating...' : 'AI Executive Digest'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
          >
            <Printer size={14} /> Print / PDF
          </button>
        </div>
      </div>

      {triage && (
        <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-5 text-sm text-ink-800 dark:border-primary-900 dark:bg-primary-950/30 dark:text-ink-100">
          <p className="font-bold text-primary-700 dark:text-primary-300">AI Operational Digest</p>
          <p className="mt-1 leading-relaxed">{triage.executiveBrief}</p>
        </div>
      )}

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Users', value: overview.totalUsers ?? 0 },
            { label: 'Colleges', value: overview.totalColleges ?? 0 },
            { label: 'Companies', value: overview.totalCompanies ?? 0 },
            { label: 'Courses', value: modules.totalCourses ?? 0 },
            { label: 'Jobs', value: modules.totalJobs ?? 0 },
            { label: 'Internships', value: modules.totalInternships ?? 0 },
            { label: 'Placement Drives', value: modules.totalDrives ?? 0 },
            { label: 'Placement Offers', value: modules.totalOffers ?? 0 },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{card.label}</p>
              <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">{card.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
