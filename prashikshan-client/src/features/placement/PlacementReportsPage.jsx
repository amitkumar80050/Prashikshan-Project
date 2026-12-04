import { Download, Printer, Award, Briefcase, TrendingUp, Users } from 'lucide-react';
import { useGetPlacementReportsQuery } from './placementApi';
import StatsCard from '../../components/placement/StatsCard';

export default function PlacementReportsPage() {
  const { data: report, isLoading } = useGetPlacementReportsQuery();

  const summary = report?.summary || {};
  const companySummary = report?.companySummary || [];
  const departmentSummary = report?.departmentSummary || [];

  const handleExportCsv = () => {
    const headers = ['Company', 'Offers Released', 'Accepted', 'Max CTC (LPA)', 'Avg CTC (LPA)'];
    const rows = companySummary.map((c) => [c.companyName, c.offersCount, c.acceptedCount, c.maxCtc, c.avgCtc]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `placement-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Placement Statistics & Reports</h1>
          <p className="mt-1 text-sm text-ink-500">
            Institutional placement analytics across drives, departments, and partner employers.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700"
          >
            <Printer size={15} /> Print / PDF
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard label="Total Drives" value={summary.totalDrives ?? 0} subtitle={`${summary.liveDrives ?? 0} currently live`} icon={Briefcase} tone="primary" />
            <StatsCard label="Total Applications" value={summary.totalApplications ?? 0} icon={Users} tone="amber" />
            <StatsCard label="Offers Released" value={summary.totalOffers ?? 0} subtitle={`${summary.acceptedOffers ?? 0} accepted`} icon={Award} tone="emerald" />
            <StatsCard label="Highest CTC" value={`${summary.highestCtc ?? 0} LPA`} subtitle={`Avg: ${summary.averageCtc ?? 0} LPA`} icon={TrendingUp} tone="violet" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Company-Wise Offers</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-ink-100 text-xs uppercase text-ink-400 dark:border-ink-800">
                    <tr>
                      <th className="py-2">Company</th>
                      <th className="py-2">Offers</th>
                      <th className="py-2">Accepted</th>
                      <th className="py-2">Max CTC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                    {companySummary.length === 0 ? (
                      <tr><td colSpan={4} className="py-6 text-center text-xs text-ink-400">No company offer records yet.</td></tr>
                    ) : companySummary.map((c) => (
                      <tr key={c.companyName}>
                        <td className="py-2.5 font-semibold text-ink-900 dark:text-white">{c.companyName}</td>
                        <td className="py-2.5">{c.offersCount}</td>
                        <td className="py-2.5 text-emerald-600 font-semibold">{c.acceptedCount}</td>
                        <td className="py-2.5">{c.maxCtc} LPA</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Department-Wise Outcomes</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-ink-100 text-xs uppercase text-ink-400 dark:border-ink-800">
                    <tr>
                      <th className="py-2">Department</th>
                      <th className="py-2">Applications</th>
                      <th className="py-2">Offers</th>
                      <th className="py-2">Accepted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                    {departmentSummary.length === 0 ? (
                      <tr><td colSpan={4} className="py-6 text-center text-xs text-ink-400">No department metrics yet.</td></tr>
                    ) : departmentSummary.map((d) => (
                      <tr key={d.department}>
                        <td className="py-2.5 font-semibold text-ink-900 dark:text-white">{d.department}</td>
                        <td className="py-2.5">{d.applications}</td>
                        <td className="py-2.5">{d.offers}</td>
                        <td className="py-2.5 text-emerald-600 font-semibold">{d.accepted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
