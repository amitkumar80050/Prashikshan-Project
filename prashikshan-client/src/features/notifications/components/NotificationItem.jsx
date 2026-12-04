import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Calendar,
  MessageSquare,
  UserCheck,
  GraduationCap,
  Award,
  Briefcase,
  Bell,
  CheckCircle,
  Clock,
  ExternalLink,
  Trash2,
  Check,
  Mail,
  Smartphone,
  AlertCircle,
} from 'lucide-react';

function getNotificationVisuals(type) {
  switch (type) {
    case 'application_update':
      return {
        icon: FileText,
        bgColor: 'bg-blue-50 text-blue-700 border-blue-200',
        label: 'Application',
      };
    case 'interview':
    case 'interview_scheduled':
      return {
        icon: Calendar,
        bgColor: 'bg-purple-50 text-purple-700 border-purple-200',
        label: 'Interview',
      };
    case 'message':
    case 'mention':
      return {
        icon: MessageSquare,
        bgColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        label: type === 'mention' ? 'Mention' : 'Message',
      };
    case 'mentorship':
      return {
        icon: UserCheck,
        bgColor: 'bg-teal-50 text-teal-700 border-teal-200',
        label: 'Mentorship',
      };
    case 'course':
    case 'course_update':
    case 'class_reminder':
    case 'assignment_deadline':
      return {
        icon: GraduationCap,
        bgColor: 'bg-amber-50 text-amber-700 border-amber-200',
        label: 'Learning',
      };
    case 'certificate_issued':
      return {
        icon: Award,
        bgColor: 'bg-amber-100 text-amber-800 border-amber-300',
        label: 'Certificate',
      };
    case 'new_posting':
    case 'job_alert':
      return {
        icon: Briefcase,
        bgColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        label: 'Opportunity',
      };
    default:
      return {
        icon: Bell,
        bgColor: 'bg-violet-50 text-violet-700 border-violet-200',
        label: 'System',
      };
  }
}

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
  onNavigate,
  compact = false,
}) {
  const navigate = useNavigate();
  const { icon: Icon, bgColor, label } = getNotificationVisuals(notification.type);
  const isUnread = !notification.isRead;

  const handleItemClick = (e) => {
    // If user clicked action buttons, do not trigger item navigation
    if (e.target.closest('button')) return;

    if (isUnread && onMarkRead) {
      onMarkRead(notification._id);
    }

    if (notification.link) {
      if (onNavigate) {
        onNavigate(notification.link);
      } else {
        navigate(notification.link);
      }
    }
  };

  const priorityColor = {
    urgent: 'bg-rose-100 text-rose-800 font-semibold',
    high: 'bg-amber-100 text-amber-800 font-semibold',
    medium: 'bg-indigo-50 text-indigo-700',
    low: 'bg-ink-100 text-ink-600',
  }[notification.priority] || '';

  return (
    <div
      onClick={handleItemClick}
      className={`group relative flex items-start gap-3 p-3.5 transition cursor-pointer rounded-2xl border ${
        isUnread
          ? 'bg-violet-50/40 border-violet-200/80 hover:bg-violet-50/70 shadow-xs'
          : 'bg-white border-ink-100 hover:bg-ink-50/60'
      }`}
    >
      {/* Category Icon */}
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl border ${bgColor} shadow-2xs`}
      >
        <Icon size={18} />
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
              {label}
            </span>
            {notification.priority && notification.priority !== 'medium' && (
              <span className={`rounded px-1.5 py-0.2 text-[9px] uppercase ${priorityColor}`}>
                {notification.priority}
              </span>
            )}
          </div>
          <span className="text-[10px] text-ink-400 shrink-0 flex items-center gap-1">
            <Clock size={11} />
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>

        <h4
          className={`text-xs mt-0.5 truncate ${
            isUnread ? 'font-bold text-ink-950' : 'font-medium text-ink-800'
          }`}
        >
          {notification.title}
        </h4>

        {notification.body && (
          <p
            className={`text-xs text-ink-600 mt-0.5 leading-relaxed ${
              compact ? 'line-clamp-1' : 'line-clamp-2'
            }`}
          >
            {notification.body}
          </p>
        )}

        {/* Action button link & delivery tags */}
        {!compact && (
          <div className="mt-2 flex items-center justify-between gap-2 pt-1 border-t border-ink-50">
            <div className="flex items-center gap-2">
              {notification.link && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 hover:underline">
                  View details <ExternalLink size={12} />
                </span>
              )}
            </div>

            {/* Delivery channel icons */}
            <div className="flex items-center gap-1 text-ink-400 text-[10px]">
              {notification.deliveryStatus?.email === 'sent' && (
                <span className="inline-flex items-center gap-0.5 text-emerald-600 font-medium" title="Email sent">
                  <Mail size={12} /> Email
                </span>
              )}
              {notification.deliveryStatus?.push === 'sent' && (
                <span className="inline-flex items-center gap-0.5 text-indigo-600 font-medium" title="Push notified">
                  <Smartphone size={12} /> Push
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right actions: Mark as Read & Delete */}
      <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
        {isUnread && onMarkRead && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMarkRead(notification._id);
            }}
            title="Mark as read"
            className="grid h-7 w-7 place-items-center rounded-xl text-ink-500 hover:bg-violet-100 hover:text-violet-700 transition"
          >
            <Check size={14} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(notification._id);
            }}
            title="Dismiss notification"
            className="grid h-7 w-7 place-items-center rounded-xl text-ink-400 hover:bg-rose-100 hover:text-rose-700 transition"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      {/* Unread dot */}
      {isUnread && (
        <span className="absolute -left-1 top-4 h-2 w-2 rounded-full bg-violet-600 ring-2 ring-white" />
      )}
    </div>
  );
}
