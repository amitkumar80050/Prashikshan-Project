import { useState } from 'react';
import {
  Shield,
  User,
  Clock,
  Globe,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  XCircle,
  Edit3,
  Layers,
  Settings,
  Megaphone,
} from 'lucide-react';

function getActionStyle(action = '') {
  if (action.includes('verify') || action.includes('approve') || action.includes('reactivate') || action.includes('activate')) {
    return {
      bg: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800',
      dot: 'bg-emerald-500',
      icon: CheckCircle,
    };
  }
  if (action.includes('deactivate') || action.includes('reject') || action.includes('delete')) {
    return {
      bg: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800',
      dot: 'bg-rose-500',
      icon: XCircle,
    };
  }
  if (action.includes('bulk')) {
    return {
      bg: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800',
      dot: 'bg-indigo-500',
      icon: Layers,
    };
  }
  if (action.includes('setting')) {
    return {
      bg: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800',
      dot: 'bg-amber-500',
      icon: Settings,
    };
  }
  if (action.includes('announcement')) {
    return {
      bg: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800',
      dot: 'bg-purple-500',
      icon: Megaphone,
    };
  }
  return {
    bg: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800',
    dot: 'bg-blue-500',
    icon: Edit3,
  };
}

export default function AuditTimeline({ logs = [], isLoading = false }) {
  const [expandedId, setExpandedId] = useState(null);

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="rounded-card border border-ink-100 bg-white p-12 text-center text-sm text-ink-500 dark:border-ink-800 dark:bg-ink-900">
        No administrative audit events recorded yet.
      </div>
    );
  }

  return (
    <div className="relative pl-6 before:absolute before:bottom-0 before:left-3 before:top-2 before:w-0.5 before:bg-ink-200 dark:before:bg-ink-800">
      <div className="space-y-6">
        {logs.map((log) => {
          const style = getActionStyle(log.action);
          const Icon = style.icon;
          const isExpanded = expandedId === log._id;
          const hasMetadata = log.metadata && Object.keys(log.metadata).length > 0;

          return (
            <div key={log._id} className="relative group">
              {/* Timeline Marker */}
              <div
                className={`absolute -left-6 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm ring-2 ring-ink-100 dark:border-ink-900 dark:ring-ink-800 ${style.dot} text-white`}
              >
                <Icon size={12} />
              </div>

              {/* Event Card */}
              <div className="rounded-card border border-ink-100 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-ink-800 dark:bg-ink-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${style.bg}`}
                    >
                      {log.action}
                    </span>

                    {log.targetType && (
                      <span className="rounded-card bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                        {log.targetType} {log.targetId ? `#${String(log.targetId).slice(-6)}` : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-ink-500 dark:text-ink-400">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                    {log.ip && (
                      <span className="flex items-center gap-1 font-mono">
                        <Globe size={12} />
                        {log.ip}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actor Info */}
                <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2 text-xs dark:border-ink-800">
                  <div className="flex items-center gap-2 text-ink-700 dark:text-ink-300">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-200 text-[10px] font-bold text-ink-800 dark:bg-ink-700 dark:text-ink-200">
                      <User size={10} />
                    </div>
                    <span>
                      Attributed to:{' '}
                      <strong>
                        {log.actor?.firstName ? `${log.actor.firstName} ${log.actor.lastName || ''}` : log.actor?.email || 'Super Admin'}
                      </strong>{' '}
                      {log.actor?.role && (
                        <span className="text-ink-400">({log.actor.role})</span>
                      )}
                    </span>
                  </div>

                  {hasMetadata && (
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : log._id)}
                      className="inline-flex items-center gap-1 text-accent-600 hover:text-accent-800 dark:text-accent-400"
                    >
                      <span>{isExpanded ? 'Hide Payload' : 'Inspect Payload'}</span>
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                  )}
                </div>

                {/* Metadata Diff Payload */}
                {isExpanded && hasMetadata && (
                  <div className="mt-3 rounded-card border border-ink-200 bg-ink-50/70 p-3 text-xs dark:border-ink-800 dark:bg-ink-950/60">
                    <p className="mb-1.5 font-semibold text-ink-700 dark:text-ink-300">
                      Attribution Metadata:
                    </p>
                    <pre className="overflow-x-auto font-mono text-[11px] text-ink-800 dark:text-ink-200">
                      {JSON.stringify(log.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
