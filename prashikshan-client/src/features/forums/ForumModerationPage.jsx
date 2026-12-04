import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  EyeOff,
  AlertTriangle,
  Clock,
  User,
  ExternalLink,
  ScrollText,
} from 'lucide-react';
import {
  useGetForumReportsQuery,
  useResolveForumReportMutation,
  useGetForumAuditLogsQuery,
} from './forumApi';
import Button from '../../components/Button';

export default function ForumModerationPage() {
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'audit'
  const [reportFilter, setReportFilter] = useState('pending'); // 'pending' | 'resolved' | 'dismissed'

  const { data: reportsData, isLoading: reportsLoading } = useGetForumReportsQuery({
    status: reportFilter,
    page: 1,
    limit: 30,
  });

  const { data: auditData, isLoading: auditLoading } = useGetForumAuditLogsQuery({
    page: 1,
    limit: 50,
  });

  const [resolveReport, { isLoading: isResolving }] = useResolveForumReportMutation();

  const reports = reportsData?.reports || [];
  const auditLogs = auditData?.logs || [];

  const handleAction = async (reportId, status, actionTaken = null) => {
    const note = window.prompt(
      `Enter resolution note for marking report as ${status}:`,
      actionTaken === 'hide_content' ? 'Content violated community rules' : 'Reviewed by moderator'
    );
    if (note === null) return;

    try {
      await resolveReport({
        id: reportId,
        status,
        resolutionNote: note,
        actionTaken,
      }).unwrap();
    } catch (err) {
      console.error('Failed to resolve report:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/forums"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-accent-600 transition-colors mb-1"
          >
            <ArrowLeft size={15} /> Back to Discussions
          </Link>
          <h1 className="font-display text-2xl font-bold text-ink-900 flex items-center gap-2">
            <ShieldAlert size={24} className="text-amber-600" />
            <span>Forum Moderation Center</span>
          </h1>
          <p className="text-xs text-ink-500 mt-0.5">
            Review community flags, take enforcement actions, and inspect audited moderation logs.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 rounded-xl border border-ink-200 bg-paper p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'reports'
                ? 'bg-accent-600 text-white shadow-sm'
                : 'text-ink-600 hover:bg-ink-100'
            }`}
          >
            <AlertTriangle size={14} /> Reported Items Queue
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'audit'
                ? 'bg-accent-600 text-white shadow-sm'
                : 'text-ink-600 hover:bg-ink-100'
            }`}
          >
            <ScrollText size={14} /> Moderation Audit Log
          </button>
        </div>
      </div>

      {/* Tab 1: Reported Items Queue */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {/* Status Sub-filter */}
          <div className="flex items-center gap-2 border-b border-ink-200 pb-2">
            {['pending', 'resolved', 'dismissed'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setReportFilter(status)}
                className={`capitalize rounded-lg px-3 py-1 text-xs font-medium transition ${
                  reportFilter === status
                    ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900'
                    : 'text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800'
                }`}
              >
                {status} ({reports.length})
              </button>
            ))}
          </div>

          {reportsLoading ? (
            <div className="h-40 rounded-2xl bg-paper/60 animate-pulse border border-ink-100" />
          ) : reports.length > 0 ? (
            <div className="space-y-3">
              {reports.map((rep) => {
                const reporterName =
                  [rep.reporter?.firstName, rep.reporter?.lastName].filter(Boolean).join(' ') ||
                  'Anonymous';

                return (
                  <div
                    key={rep._id}
                    className="rounded-2xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-rose-50 px-2.5 py-0.5 font-bold uppercase text-rose-700 border border-rose-200">
                          {rep.reason}
                        </span>
                        <span className="capitalize font-semibold text-ink-700">
                          Target: {rep.targetType}
                        </span>
                      </div>
                      <span className="text-ink-400">
                        Reported on {new Date(rep.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {/* Target Content Preview */}
                    <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-3.5 text-xs text-ink-800 dark:bg-ink-900/40 dark:text-ink-200">
                      <div className="font-semibold text-ink-900 dark:text-ink-100 mb-1">
                        Content Preview:
                      </div>
                      {rep.targetPreview?.title && (
                        <p className="font-bold text-ink-900 mb-1">{rep.targetPreview.title}</p>
                      )}
                      <p className="line-clamp-3 text-ink-700 dark:text-ink-300">
                        {rep.targetPreview?.body ||
                          rep.targetPreview?.content ||
                          'Target content preview unavailable.'}
                      </p>
                    </div>

                    {/* Reporter note */}
                    {rep.description && (
                      <p className="text-xs text-ink-600">
                        <span className="font-semibold text-ink-800">Reporter explanation:</span> &quot;{rep.description}&quot;
                      </p>
                    )}

                    {/* Footer Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3">
                      <div className="text-[11px] text-ink-500">
                        Reported by: <span className="font-medium text-ink-800">{reporterName}</span> ({rep.reporter?.email})
                      </div>

                      {rep.status === 'pending' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAction(rep._id, 'dismissed')}
                            disabled={isResolving}
                            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-paper px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-100 shadow-sm"
                          >
                            <XCircle size={13} className="text-ink-400" /> Dismiss Flag
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(rep._id, 'resolved')}
                            disabled={isResolving}
                            className="inline-flex items-center gap-1 rounded-lg bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-700 shadow-sm"
                          >
                            <CheckCircle2 size={13} /> Mark Resolved
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(rep._id, 'resolved', 'hide_content')}
                            disabled={isResolving}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 shadow-sm"
                          >
                            <EyeOff size={13} /> Resolve & Hide Content
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 size={14} /> Status: {rep.status} · Note: {rep.resolutionNote || 'None'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center space-y-2">
              <CheckCircle2 size={28} className="mx-auto text-emerald-500" />
              <h3 className="font-semibold text-ink-800 text-sm">No {reportFilter} reports</h3>
              <p className="text-xs text-ink-500">All clean! The community is constructive and compliant.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Moderation Audit Log */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink-900">
              Audit Trail ({auditLogs.length} logged actions)
            </h2>
            <span className="text-xs text-ink-500">
              Every moderator action is permanently logged for compliance.
            </span>
          </div>

          {auditLoading ? (
            <div className="h-40 rounded-2xl bg-paper/60 animate-pulse border border-ink-100" />
          ) : auditLogs.length > 0 ? (
            <div className="rounded-2xl border border-ink-200/90 bg-paper shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-ink-200 bg-ink-50/70 text-ink-600 font-semibold">
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Target Type</th>
                    <th className="py-3 px-4">Moderator</th>
                    <th className="py-3 px-4">Reason / Notes</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100 text-ink-700">
                  {auditLogs.map((log) => {
                    const actorName =
                      [log.actor?.firstName, log.actor?.lastName].filter(Boolean).join(' ') ||
                      'System Moderator';

                    return (
                      <tr key={log._id} className="hover:bg-ink-50/50">
                        <td className="py-3 px-4">
                          <span className="font-semibold rounded bg-ink-100 px-2 py-0.5 text-[11px] text-ink-800 uppercase">
                            {log.action?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 capitalize font-medium">{log.targetType}</td>
                        <td className="py-3 px-4 font-semibold text-ink-900">
                          {actorName}
                          <span className="text-[10px] text-ink-400 block">{log.actor?.role}</span>
                        </td>
                        <td className="py-3 px-4 max-w-xs truncate text-ink-600">
                          {log.reason || '—'}
                        </td>
                        <td className="py-3 px-4 text-ink-500 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center">
              <p className="text-xs text-ink-500">No moderation audit entries recorded yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
