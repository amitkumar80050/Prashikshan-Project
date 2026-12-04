import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Video, Users, Award, Star, ArrowRight } from 'lucide-react';
import RegistrationButton from './RegistrationButton';

const TYPE_CONFIG = {
  webinar: {
    label: 'Webinar',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  workshop: {
    label: 'Workshop',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  hackathon: {
    label: 'Hackathon',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  event: {
    label: 'Event',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
};

const MODE_CONFIG = {
  online: { label: 'Online', icon: Video, color: 'text-blue-600 dark:text-blue-400' },
  offline: { label: 'In-Person', icon: MapPin, color: 'text-rose-600 dark:text-rose-400' },
  hybrid: { label: 'Hybrid', icon: Video, color: 'text-purple-600 dark:text-purple-400' },
};

export default function EventCard({ event, showOrganizer = true }) {
  if (!event) return null;

  const typeMeta = TYPE_CONFIG[event.type] || TYPE_CONFIG.event;
  const modeMeta = MODE_CONFIG[event.mode] || MODE_CONFIG.online;
  const ModeIcon = modeMeta.icon;

  const startDate = new Date(event.startDate);
  const now = new Date();
  const isPast = new Date(event.endDate) < now;
  const isLive = startDate <= now && new Date(event.endDate) >= now;

  const percentFilled =
    event.capacity > 0
      ? Math.min(100, Math.round((event.registeredCount / event.capacity) * 100))
      : 0;

  const fallbackBanner =
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80';

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-ink-100 bg-paper transition-all duration-200 hover:-translate-y-1 hover:border-accent-200 hover:shadow-card-hover dark:border-ink-800 dark:bg-ink-900">
      <div>
        {/* Banner with Badges */}
        <div className="relative h-44 w-full overflow-hidden bg-ink-100 dark:bg-ink-800">
          <img
            src={event.bannerUrl || fallbackBanner}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = fallbackBanner;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Top Badges */}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm ${typeMeta.badge}`}
            >
              {typeMeta.label}
            </span>

            {isLive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white shadow animate-pulse">
                <span className="h-2 w-2 rounded-full bg-white" /> LIVE
              </span>
            )}
          </div>

          {/* Mode Pill */}
          <div className="absolute right-3 top-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-ink-800 shadow-sm backdrop-blur-md dark:bg-ink-900/90 dark:text-ink-200">
              <ModeIcon size={12} className={modeMeta.color} /> {modeMeta.label}
            </span>
          </div>

          {/* Date Overlay in Banner */}
          <div className="absolute bottom-3 left-3 text-white">
            <p className="text-xs font-medium uppercase tracking-wider text-white/80">
              {startDate.toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </p>
            <p className="text-sm font-bold">
              {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {/* Certificate Badge */}
          {event.certificateEligible && (
            <div
              title="Certificate of participation provided upon attendance"
              className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-amber-500/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm"
            >
              <Award size={12} /> Certificate
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5">
          {/* Category & Rating */}
          <div className="mb-2 flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span className="font-semibold uppercase tracking-wider text-accent-600 dark:text-accent-400">
              {event.category?.replace(/_/g, ' ')}
            </span>

            {event.averageRating > 0 && (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                <Star size={13} className="fill-amber-400" />
                {event.averageRating.toFixed(1)} ({event.feedbackCount})
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="line-clamp-2 font-display text-base font-bold text-ink-900 transition-colors group-hover:text-accent-600 dark:text-white">
            <Link to={`/events/${event._id}`}>{event.title}</Link>
          </h3>

          {/* Description Snippet */}
          <p className="mt-2 line-clamp-2 text-xs text-ink-600 dark:text-ink-300">
            {event.description}
          </p>

          {/* Meta Info */}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1">
              <Clock size={13} /> {event.durationMinutes || 60} mins
            </span>

            {event.mode !== 'online' && event.location && (
              <span className="inline-flex max-w-[160px] truncate items-center gap-1" title={event.location}>
                <MapPin size={13} /> {event.location}
              </span>
            )}
          </div>

          {/* Capacity Progress Bar */}
          {event.capacity > 0 && (
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px] text-ink-500">
                <span>
                  <Users size={12} className="inline mr-1 text-ink-400" />
                  Seats filled
                </span>
                <span className="font-semibold text-ink-700 dark:text-ink-300">
                  {event.registeredCount} / {event.capacity}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    percentFilled >= 90
                      ? 'bg-rose-500'
                      : percentFilled >= 70
                      ? 'bg-amber-500'
                      : 'bg-accent-600'
                  }`}
                  style={{ width: `${percentFilled}%` }}
                />
              </div>
            </div>
          )}

          {/* Organizer / Speaker Avatar */}
          {showOrganizer && event.organizer && (
            <div className="mt-4 flex items-center gap-2.5 border-t border-ink-100 pt-3 dark:border-ink-800">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-accent-100 text-xs font-bold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                {event.organizer.avatar ? (
                  <img
                    src={event.organizer.avatar}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  (event.organizer.firstName?.[0] || 'O').toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-ink-800 dark:text-ink-200">
                  {event.organizer.firstName} {event.organizer.lastName}
                </p>
                <p className="truncate text-[11px] text-ink-400 capitalize">
                  {event.organizer.role?.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/50">
        <RegistrationButton
          event={event}
          isRegistered={event.isRegistered}
          userRegistration={event.userRegistration}
        />

        <Link
          to={`/events/${event._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-600 hover:text-accent-700 hover:underline dark:text-accent-400"
        >
          Details <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}
