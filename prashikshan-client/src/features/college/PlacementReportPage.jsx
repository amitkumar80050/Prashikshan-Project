import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, Sparkles } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetCollegeQuery,
  useGetPlacementReportQuery,
  useGetCollegeCohortInsightsMutation,
  useGetCollegeReportSummaryMutation,
} from './collegeApi';
import InstitutionCard from '../../components/college/InstitutionCard';
import ReportFilters from '../../components/college/ReportFilters';
import AnalyticsWidget from '../../components/college/AnalyticsWidget';
import Button from '../../components/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function PlacementReportPage() {
  const { user } = useAuth();
  const collegeId = user?.college;

  const { data: collegeRes } = useGetCollegeQuery(collegeId, { skip: !collegeId });
  const { data, isLoading } = useGetPlacementReportQuery(collegeId, { skip: !collegeId });
  const [fetchCohortInsights, { data: cohortRes, isLoading: loadingInsights }] =
    useGetCollegeCohortInsightsMutation();
  const [fetchSummary, { data: summaryRes, isLoading: loadingSummary }] =
    useGetCollegeReportSummaryMutation();

  const [filters, setFilters] = useState({
    academicYear: '2025-26',
    department: 'all',
    type: 'all',
  });

  const college = collegeRes?.data || {};
  const report = data?.data || {};
  const byDept = report.studentsByDepartment || {};
  const departments = Object.keys(byDept);

  const filteredDeptMap = useMemo(() => {
    if (filters.department === 'all') return byDept;
    return byDept[filters.department] !== undefined
      ? { [filters.department]: byDept[filters.department] }
      : {};
  }, [byDept, filters.department]);

  const handleExportCsv = () => {
    const rows = [
      ['Department', 'Student Count'],
      ...Object.entries(filteredDeptMap).map(([dept, count]) => [dept, String(count)]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Placement_Report_${filters.academicYear}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const insights = cohortRes?.data;
  const executiveSummary = summaryRes?.data?.executiveSummary;

  return (
    <div className="space-y-6">
      <InstitutionCard college={college} />

      <ReportFilters
        filters={filters}
        departments={departments}
        onChange={setFilters}
        onExportCsv={handleExportCsv}
        onPrintPdf={() => window.print()}
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Total Students</p>
          <p className="mt-1 text-2xl font-bold text-ink-900 dark:text-white">{report.totalStudents || 0}</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Resume Completion Rate</p>
          <p className="mt-1 text-2xl font-bold text-teal-600">{report.resumeCompletionRate || 0}%</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Average CGPA</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">{report.averageCgpa || 0}</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-400">Departments Tracked</p>
          <p className="mt-1 text-2xl font-bold text-ink-900 dark:text-white">{departments.length}</p>
        </div>
      </div>

      {/* Analytics + AI Executive Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AnalyticsWidget
          title="Students by Department"
          dataMap={filteredDeptMap}
          emptyMessage="No student department records found."
        />

        <div className="space-y-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-white">
              <Sparkles size={16} className="text-primary-600" /> AI Placement &amp; Readiness Intelligence
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                loading={loadingSummary}
                onClick={() =>
                  fetchSummary({
                    id: collegeId,
                    totalStudents: report.totalStudents || 0,
                    placedStudents: report.placedStudents || 0,
                    averageCgpa: report.averageCgpa || 0,
                    resumeCompletionRate: report.resumeCompletionRate || 0,
                  })
                }
              >
                Executive Summary
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Sparkles}
                loading={loadingInsights}
                onClick={() => fetchCohortInsights(collegeId)}
              >
                Cohort Insights
              </Button>
            </div>
          </div>

          {executiveSummary && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs leading-relaxed text-ink-800 dark:border-indigo-900 dark:bg-indigo-950/20 dark:text-ink-200">
              <p className="mb-1 font-semibold text-indigo-700 dark:text-indigo-300">Executive Summary</p>
              <p>{executiveSummary}</p>
            </div>
          )}

          {insights ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                <AlertTriangle size={15} className="shrink-0" />
                <span>
                  <strong>{insights.atRiskUnplacedCount}</strong> unplaced student(s) flagged for priority readiness support.
                </span>
              </div>

              {insights.cohortSkillGaps?.length > 0 && (
                <div>
                  <p className="mb-1.5 font-semibold text-ink-700 dark:text-ink-200">Cohort Skill Gaps</p>
                  <div className="flex flex-wrap gap-1.5">
                    {insights.cohortSkillGaps.map((sk) => (
                      <span key={sk} className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {insights.recommendedWorkshops?.length > 0 && (
                <div>
                  <p className="mb-1.5 font-semibold text-ink-700 dark:text-ink-200">Recommended Campus Workshops</p>
                  <div className="space-y-1.5">
                    {insights.recommendedWorkshops.map((w, i) => (
                      <Link
                        key={i}
                        to="/college/training"
                        className="flex items-center justify-between rounded-xl border border-ink-100 bg-ink-50/60 px-3 py-2 hover:border-primary-300 dark:border-ink-800 dark:bg-ink-950/40"
                      >
                        <span className="flex items-center gap-2 font-medium text-ink-800 dark:text-ink-200">
                          <BookOpen size={13} className="text-primary-600" /> {w.title}
                        </span>
                        <span className="text-[11px] text-primary-600 font-semibold">Schedule →</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-ink-400">
              Click <strong>Cohort Insights</strong> or <strong>Executive Summary</strong> to generate AI-powered institutional readiness metrics.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
