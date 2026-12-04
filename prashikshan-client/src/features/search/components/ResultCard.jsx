import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  GraduationCap,
  BookOpen,
  FolderGit2,
  Trophy,
  Calendar,
  MessageSquare,
  Users,
  Building2,
  ExternalLink,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';

const TYPE_CONFIG = {
  job: {
    label: 'Job',
    icon: Briefcase,
    badgeBg: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-500/20',
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  internship: {
    label: 'Internship',
    icon: Briefcase,
    badgeBg: 'bg-teal-500/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-400 border-teal-500/20',
    iconBg: 'bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400',
  },
  course: {
    label: 'Course',
    icon: BookOpen,
    badgeBg: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400 border-violet-500/20',
    iconBg: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
  },
  project: {
    label: 'Project',
    icon: FolderGit2,
    badgeBg: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border-amber-500/20',
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
  },
  hackathon: {
    label: 'Hackathon',
    icon: Trophy,
    badgeBg: 'bg-fuchsia-500/10 text-fuchsia-600 dark:bg-fuchsia-500/20 dark:text-fuchsia-400 border-fuchsia-500/20',
    iconBg: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/50 dark:text-fuchsia-400',
  },
  event: {
    label: 'Event',
    icon: Calendar,
    badgeBg: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 border-rose-500/20',
    iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
  },
  forum: {
    label: 'Discussion',
    icon: MessageSquare,
    badgeBg: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400 border-sky-500/20',
    iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400',
  },
  alumni: {
    label: 'Alumni',
    icon: GraduationCap,
    badgeBg: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400 border-indigo-500/20',
    iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400',
  },
  mentor: {
    label: 'Mentor',
    icon: Users,
    badgeBg: 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 border-orange-500/20',
    iconBg: 'bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400',
  },
  company: {
    label: 'Company',
    icon: Building2,
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border-blue-500/20',
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
  },
};

export default function ResultCard({ item }) {
  if (!item) return null;

  const config = TYPE_CONFIG[item.type] || {
    label: item.type || 'Result',
    icon: Sparkles,
    badgeBg: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300 border-ink-200',
    iconBg: 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300',
  };

  const Icon = config.icon;
  const targetUrl = item.url || '#';

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-ink-100 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900/90 dark:hover:border-primary-700">
      <div>
        {/* Top Header: Badge & Meta */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${config.badgeBg}`}
          >
            <Icon size={12} className="shrink-0" />
            {config.label}
          </span>

          {item.meta && (
            <span className="text-xs text-ink-400 dark:text-ink-500 truncate max-w-[200px]">
              {item.meta}
            </span>
          )}
        </div>

        {/* Title & Subtitle */}
        <div className="flex items-start gap-3.5 mb-2.5">
          {item.avatar ? (
            <img
              src={item.avatar}
              alt={item.title}
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-primary-500/20"
            />
          ) : (
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.iconBg}`}>
              <Icon size={20} />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <Link
              to={targetUrl}
              className="block font-semibold text-ink-900 transition-colors group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400 text-base leading-snug line-clamp-1"
            >
              {item.title}
            </Link>

            {item.subtitle && (
              <p className="mt-0.5 text-xs font-medium text-ink-500 dark:text-ink-400 line-clamp-1">
                {item.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Description snippet */}
        {item.description && (
          <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}

        {/* Tags / Skills Pill List */}
        {item.tags && item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 4).map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center rounded-md bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300"
              >
                #{tag}
              </span>
            ))}
            {item.tags.length > 4 && (
              <span className="text-[11px] text-ink-400 dark:text-ink-500 self-center">
                +{item.tags.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="mt-4 pt-3 border-t border-ink-100/70 dark:border-ink-800/70 flex items-center justify-between">
        <span className="text-[11px] text-ink-400 dark:text-ink-500">
          {item.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={11} /> {item.location}
            </span>
          )}
        </span>

        <Link
          to={targetUrl}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          View Details
          <ExternalLink size={12} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
