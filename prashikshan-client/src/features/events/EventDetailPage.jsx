import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Users,
  Award,
  Star,
  Share2,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import Button from '../../components/Button';
import RegistrationButton from './components/RegistrationButton';
import EventFeedbackModal from './components/EventFeedbackModal';
import {
  useGetEventByIdQuery,
  useGetEventFeedbackQuery,
} from './eventsApi';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const { data: eventData, isLoading, refetch } = useGetEventByIdQuery(id);
  const { data: feedbackData, refetch: refetchFeedback } = useGetEventFeedbackQuery(id);

  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const event = eventData?.data;
  const reviews = feedbackData?.data || [];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 py-8">
        <div className="h-64 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-96 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
          <div className="h-96 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <AlertCircle size={40} className="mx-auto text-ink-300" />
        <h2 className="mt-3 font-display text-lg font-bold">Event not found</h2>
        <p className="mt-1 text-xs text-ink-500">The event may have been removed or cancelled.</p>
        <Link to="/events" className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Back to Events
          </Button>
        </Link>
      </div>
    );
  }

  const isOrganizer =
    user && (event.organizer?._id === user._id || user.role === 'super_admin');

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  const now = new Date();
  const isPast = endDate < now;
  const isLive = startDate <= now && endDate >= now;

  const isAttended =
    event.userRegistration && event.userRegistration.status === 'attended';

  const percentFilled =
    event.capacity > 0
      ? Math.min(100, Math.round((event.registeredCount / event.capacity) * 100))
      : 0;

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCalendar = () => {
    // Generate .ics calendar download
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Prashikshan//Events//EN
BEGIN:VEVENT
UID:${event._id}@prashikshan.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTEND:${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:${event.title}
DESCRIPTION:${event.description.replace(/\n/g, '\\n')}
LOCATION:${event.mode === 'online' ? event.joinUrl || 'Online' : event.location || 'In-Person'}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.title.replace(/[^a-z0-9]/gi, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fallbackBanner =
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white"
        >
          <ChevronLeft size={16} /> Back to Events
        </Link>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ink-100 bg-paper px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm transition-colors hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300"
        >
          <Share2 size={13} /> {copied ? 'Link Copied!' : 'Share Event'}
        </button>
      </div>

      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-paper shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-ink-900">
          <img
            src={event.bannerUrl || fallbackBanner}
            alt={event.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.src = fallbackBanner;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

          {/* Badges in Banner */}
          <div className="absolute left-6 top-6 flex flex-wrap gap-2">
            <span className="rounded-full bg-accent-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow">
              {event.type}
            </span>

            <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
              {event.mode === 'online' ? (
                <Video size={13} className="inline mr-1 text-blue-400" />
              ) : (
                <MapPin size={13} className="inline mr-1 text-rose-400" />
              )}
              <span className="capitalize">{event.mode}</span>
            </span>

            {isLive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow animate-pulse">
                <span className="h-2 w-2 rounded-full bg-white" /> LIVE SESSION NOW
              </span>
            )}
          </div>

          {/* Bottom Title Overlay */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-300">
              {event.category?.replace(/_/g, ' ')}
            </p>
            <h1 className="mt-1 font-display text-2xl font-black sm:text-3xl md:text-4xl text-white">
              {event.title}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-white/80">
              Organized by{' '}
              <strong className="text-white">
                {event.organizer?.firstName} {event.organizer?.lastName}
              </strong>{' '}
              ({event.organizer?.role?.replace(/_/g, ' ')})
            </p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT COLUMN: Overview, Agenda, Speakers, Feedback */}
        <div className="space-y-6 lg:col-span-2">
          {/* About & Description */}
          <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-6 shadow-card dark:border-ink-800 dark:bg-ink-900">
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              About This Session
            </h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700 dark:text-ink-300">
              {event.description}
            </div>

            {/* Tags */}
            {event.tags && event.tags.length > 0 && (
              <div className="mt-6 border-t border-ink-100 pt-4 dark:border-ink-800">
                <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-2">
                  Topics & Technologies
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-ink-50 px-2.5 py-1 text-xs font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Prerequisites */}
            {event.prerequisites && event.prerequisites.length > 0 && (
              <div className="mt-4 border-t border-ink-100 pt-4 dark:border-ink-800">
                <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-2">
                  Prerequisites
                </p>
                <ul className="space-y-1 text-xs text-ink-600 dark:text-ink-300">
                  {event.prerequisites.map((req, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Speakers Section */}
          {event.speakers && event.speakers.length > 0 && (
            <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-6 shadow-card dark:border-ink-800 dark:bg-ink-900">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                Featured Speakers & Mentors
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {event.speakers.map((spk, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-ink-100 bg-ink-50/40 p-4 dark:border-ink-800 dark:bg-ink-800/40"
                  >
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent-100 text-sm font-bold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                      {spk.avatarUrl ? (
                        <img
                          src={spk.avatarUrl}
                          alt={spk.name}
                          className="h-full w-full rounded-xl object-cover"
                        />
                      ) : (
                        spk.name[0]
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink-900 dark:text-white">{spk.name}</p>
                      <p className="text-xs text-accent-600 dark:text-accent-400 font-medium">
                        {spk.title}
                        {spk.company && ` • ${spk.company}`}
                      </p>
                      {spk.bio && (
                        <p className="mt-1 line-clamp-2 text-xs text-ink-500">{spk.bio}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews & Feedback Section */}
          <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-6 shadow-card dark:border-ink-800 dark:bg-ink-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                  Participant Feedback & Reviews
                </h2>
                <p className="text-xs text-ink-500">
                  {event.averageRating > 0
                    ? `Rated ${event.averageRating.toFixed(1)} / 5 from ${event.feedbackCount} attendees`
                    : 'No reviews yet for this event.'}
                </p>
              </div>

              {/* Show feedback button if user registered/attended */}
              {event.isRegistered && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFeedbackModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                >
                  <Star size={14} className="text-amber-500" /> Write Review
                </Button>
              )}
            </div>

            {/* Reviews List */}
            <div className="mt-4 space-y-3">
              {reviews.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-400">
                  Be the first participant to leave a review after attending!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-xl border border-ink-100 bg-ink-50/30 p-3.5 dark:border-ink-800 dark:bg-ink-800/30"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="grid h-7 w-7 place-items-center rounded-full bg-accent-100 text-xs font-bold text-accent-700">
                          {rev.user?.firstName?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-ink-900 dark:text-white">
                            {rev.user?.firstName} {rev.user?.lastName}
                          </p>
                          <p className="text-[10px] text-ink-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                        <Star size={13} className="fill-amber-400" />
                        {rev.rating} / 5
                      </div>
                    </div>

                    {rev.comment && (
                      <p className="mt-2 text-xs text-ink-700 dark:text-ink-300">{rev.comment}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Action Card, Timing, Location, Organizer Tools */}
        <div className="space-y-6">
          {/* Main Action & Registration Card */}
          <div className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-6 shadow-card dark:border-ink-800 dark:bg-ink-900">
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
              Event Registration
            </h3>

            {/* Capacity Meter */}
            {event.capacity > 0 && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-ink-500 mb-1">
                  <span>Available Seats</span>
                  <span className="font-bold text-ink-800 dark:text-ink-200">
                    {event.registeredCount} / {event.capacity}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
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

            {/* Registration Action */}
            <div className="mt-5 border-t border-ink-100 pt-4 dark:border-ink-800">
              <RegistrationButton
                event={event}
                isRegistered={event.isRegistered}
                userRegistration={event.userRegistration}
                onStatusChange={() => refetch()}
              />
            </div>

            {/* Add to Calendar Button */}
            <button
              onClick={handleDownloadCalendar}
              className="mt-3 w-full rounded-xl border border-ink-100 bg-paper py-2 text-center text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300 transition-colors"
            >
              <Calendar size={14} className="inline mr-1 text-accent-600" /> Add to Calendar (.ics)
            </button>
          </div>

          {/* Schedule & Timing Card */}
          <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-card dark:border-ink-800 dark:bg-ink-900 space-y-3.5">
            <h3 className="font-display text-sm font-bold text-ink-900 dark:text-white uppercase tracking-wider text-ink-400">
              Schedule & Location
            </h3>

            <div className="flex items-start gap-3 text-xs">
              <Calendar size={16} className="text-accent-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-ink-900 dark:text-white">Date</p>
                <p className="text-ink-600 dark:text-ink-400">
                  {startDate.toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-xs">
              <Clock size={16} className="text-accent-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-ink-900 dark:text-white">Time & Duration</p>
                <p className="text-ink-600 dark:text-ink-400">
                  {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                  {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                  ({event.durationMinutes || 60} mins)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-xs">
              {event.mode === 'online' ? (
                <Video size={16} className="text-blue-500 mt-0.5 shrink-0" />
              ) : (
                <MapPin size={16} className="text-rose-500 mt-0.5 shrink-0" />
              )}
              <div>
                <p className="font-semibold text-ink-900 dark:text-white">Format & Venue</p>
                <p className="text-ink-600 dark:text-ink-400 capitalize">
                  {event.mode} •{' '}
                  {event.mode === 'online'
                    ? 'Virtual Meeting (Jitsi / Video Link)'
                    : event.location || 'Campus Auditorium'}
                </p>
              </div>
            </div>

            {/* Certificate Benefit Box */}
            {event.certificateEligible && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 dark:border-amber-900/40 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <Award size={16} /> Verifiable Certificate Included
                </div>
                <p className="mt-1 text-[11px] text-amber-900/80 dark:text-amber-300/80">
                  Attendees will receive an official verifiable digital credential with tamper-proof QR verification upon confirmed session attendance.
                </p>
              </div>
            )}
          </div>

          {/* Organizer Management Tools (For Host or Admin) */}
          {isOrganizer && (
            <div className="rounded-2xl border border-accent-200 bg-accent-50/30 p-5 shadow-card dark:border-accent-900/40 dark:bg-accent-950/20">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-accent-800 dark:text-accent-300">
                <ShieldCheck size={16} /> Organizer Controls
              </div>

              <div className="mt-4 space-y-2">
                <Link to={`/events/${event._id}/attendance`} className="block">
                  <Button variant="accent" size="sm" className="w-full text-xs font-semibold">
                    Manage Attendance & Issue Certificates
                  </Button>
                </Link>

                <Link to={`/events/${event._id}/edit`} className="block">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    Edit Event Details
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Submission Modal */}
      {feedbackModalOpen && (
        <EventFeedbackModal
          eventId={event._id}
          eventTitle={event.title}
          onClose={() => setFeedbackModalOpen(false)}
          onSuccess={() => {
            refetch();
            refetchFeedback();
          }}
        />
      )}
    </div>
  );
}
