import { Briefcase, CheckCircle2, Clock, Users } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useGetCompanyScopedAnalyticsQuery } from './companyApi';
import AnalyticsWidget from '../../components/company/AnalyticsWidget';
import StatsCard from '../../components/placement/StatsCard';

export default function CompanyAnalyticsPage() {
  const { user } = useAuth();
  const companyId = user?.company;
  const { data: analytics, isLoading } = useGetCompanyScopedAnalyticsQuery(companyId, { skip: !companyId });

  const summary = analytics?.summary || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Hiring & Recruitment Analytics</h1>
        <p className="mt-1 text-sm text-ink-500">
          Track open requisitions, applicant volume, stage conversion rates, and time-to-hire.
        </p>
      </div>

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard label="Job Requisitions" value={summary.totalJobPostings ?? 0} subtitle={`${summary.openJobs ?? 0} open`} icon={Briefcase} tone="primary" />
            <StatsCard label="Internship Roles" value={summary.totalInternshipPostings ?? 0} icon={Users} tone="violet" />
            <StatsCard label="Total Applicants" value={summary.totalApplications ?? 0} icon={CheckCircle2} tone="emerald" />
            <StatsCard label="Avg Time to Hire" value={`${summary.avgDaysToHire ?? 0}d`} icon={Clock} tone="amber" />
          </div>
          <AnalyticsWidget analytics={analytics} />
        </>
      )}
    </div>
  );
}
