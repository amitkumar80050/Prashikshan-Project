import {
  Users,
  School,
  Building2,
  UserCheck,
  ScrollText,
  AlertTriangle,
  ShieldCheck,
  Megaphone,
  Settings,
  ArrowRight,
  Clock,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardCard from '../../components/DashboardCard';
import { useGetSummaryQuery, useGetAuditLogsQuery, useGetAiTriageSummaryMutation } from './adminApi';
import AdminNav from './components/AdminNav';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetSummaryQuery();
  const { data: auditData } = useGetAuditLogsQuery({ limit: 5 });
  const [runAiTriage, { data: aiTriage, isLoading: triaging }] = useGetAiTriageSummaryMutation();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <AdminNav />
        <div className="flex justify-center p-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <AdminNav />
        <div className="rounded-card border border-rose-200 bg-rose-50 p-6 text-center text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          Unable to load platform summary. Please ensure you are logged in with Super Admin privileges.
        </div>
      </div>
    );
  }

  const stats = data || {};
  const recentLogs = auditData?.items || [];

  return (
    <div className="space-y-6">
      <AdminNav />

      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          Super Admin Control Plane
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Centralized governance, audit trail verification, RBAC permissions, and platform entities.
        </p>
      </div>

      {/* AI Operations & Moderation Triage Card */}
      <div className="rounded-2xl border border-primary-200/80 bg-gradient-to-r from-primary-50/60 via-white to-indigo-50/30 p-5 shadow-sm dark:border-primary-900/50 dark:from-primary-950/20 dark:via-ink-900 dark:to-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-primary-600" />
            <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">AI Operations & Moderation Triage</h2>
          </div>
          <button
            type="button"
            disabled={triaging}
            onClick={() => runAiTriage()}
            className="rounded-xl bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {triaging ? 'Summarizing...' : 'Generate Triage Summary'}
          </button>
        </div>
        {aiTriage ? (
          <div className="mt-3 space-y-1.5 text-xs text-ink-700 dark:text-ink-200">
            <p className="leading-relaxed">{aiTriage.executiveBrief}</p>
            {(aiTriage.priorityAlerts || []).map((alert, i) => (
              <p key={i} className="font-semibold text-amber-700 dark:text-amber-300">• {alert}</p>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-ink-500">
            Summarize pending verification & complaint backlogs for human-approved review.
          </p>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <DashboardCard
          label="Total Users"
          value={stats.totalUsers || 0}
          icon={Users}
          accent="ink"
          onClick={() => navigate('/admin/users')}
        />
        <DashboardCard
          label="Pending Colleges"
          value={stats.pendingColleges ?? Math.max(0, (stats.totalColleges || 0) - (stats.verifiedColleges || 0))}
          icon={School}
          accent="amber"
          onClick={() => navigate('/admin/verification')}
        />
        <DashboardCard
          label="Pending Companies"
          value={stats.pendingCompanies ?? Math.max(0, (stats.totalCompanies || 0) - (stats.verifiedCompanies || 0))}
          icon={Building2}
          accent="amber"
          onClick={() => navigate('/admin/verification')}
        />
        <DashboardCard
          label="Pending Mentors"
          value={stats.pendingMentorApprovals || 0}
          icon={UserCheck}
          accent="amber"
          onClick={() => navigate('/admin/verification')}
        />
        <DashboardCard
          label="Complaints Pending"
          value={stats.pendingComplaints || 0}
          icon={AlertTriangle}
          accent="rose"
          onClick={() => navigate('/admin/complaints')}
        />
        <DashboardCard
          label="Audit Events (7d)"
          value={stats.recentAuditCount || 0}
          icon={ScrollText}
          accent="teal"
          onClick={() => navigate('/admin/audit-logs')}
        />
      </div>

      {/* Quick Governance Actions */}
      <div className="rounded-card border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-4 text-base font-bold text-ink-900 dark:text-white">
          Platform Governance Modules
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => navigate('/admin/users')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                <Users size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">User Directory</p>
                <p className="text-[11px] text-ink-500">Bulk & role actions</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/verification')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                <UserCheck size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">Verification Queue</p>
                <p className="text-[11px] text-ink-500">Colleges, companies, mentors</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/roles')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">Roles & RBAC Matrix</p>
                <p className="text-[11px] text-ink-500">Configure permission scopes</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/complaints')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                <AlertTriangle size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">Reports & Grievances</p>
                <p className="text-[11px] text-ink-500">Review & resolve flags</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/announcements')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                <Megaphone size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">Announcements</p>
                <p className="text-[11px] text-ink-500">Targeted platform broadcasts</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/audit-logs')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                <ScrollText size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">Audit Trail</p>
                <p className="text-[11px] text-ink-500">Attributable privilege logs</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/settings')}
            className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-4 text-left transition hover:border-accent-300 hover:bg-accent-50/30 dark:border-ink-800 dark:bg-ink-800/40 dark:hover:border-accent-700"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Settings size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-900 dark:text-white">System Settings</p>
                <p className="text-[11px] text-ink-500">Global config & feature flags</p>
              </div>
            </div>
            <ArrowRight size={14} className="text-ink-400" />
          </button>
        </div>
      </div>

      {/* Live Recent Attributable Audit Log Feed */}
      <div className="rounded-card border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-accent-600" />
            <h2 className="text-base font-bold text-ink-900 dark:text-white">
              Recent Privileged Audit Events
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/audit-logs')}
            className="text-xs font-medium text-accent-600 hover:text-accent-800 dark:text-accent-400"
          >
            View Full Trail →
          </button>
        </div>

        <div className="divide-y divide-ink-100 dark:divide-ink-800">
          {recentLogs.map((log) => (
            <div key={log._id} className="flex items-center justify-between py-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono font-semibold text-ink-800 dark:text-ink-200">
                  {log.action}
                </span>
                {log.targetType && (
                  <span className="rounded-card bg-ink-100 px-2 py-0.5 text-ink-600 dark:bg-ink-800 dark:text-ink-400">
                    {log.targetType}
                  </span>
                )}
                <span className="text-ink-500">
                  by {log.actor?.firstName ? `${log.actor.firstName} ${log.actor.lastName || ''}` : log.actor?.email || 'Admin'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink-400">
                <Clock size={12} />
                <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
          {recentLogs.length === 0 && (
            <p className="py-6 text-center text-xs text-ink-400">
              No recent administrative actions recorded yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}