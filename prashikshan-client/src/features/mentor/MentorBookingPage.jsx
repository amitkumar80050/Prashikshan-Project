import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Video,
  Phone,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Building2,
  GraduationCap,
  Star,
  FileCode,
} from 'lucide-react';
import { useGetMentorByIdQuery, useBookSessionMutation } from './mentorApi';
import useAuth from '../../hooks/useAuth';
import Calendar from './components/Calendar';
import Button from '../../components/Button';

const AGENDA_TEMPLATES = [
  'Technical Architecture & Code Review',
  'Resume & Portfolio Feedback',
  'Mock Coding / System Design Interview',
  'Career Roadmap & Industry Transition',
  'Internship & Placement Strategy',
];

const DURATIONS = [
  { minutes: 30, label: '30 mins', desc: 'Standard 1-on-1 coaching' },
  { minutes: 45, label: '45 mins', desc: 'In-depth review & problem solving' },
  { minutes: 60, label: '60 mins', desc: 'Comprehensive architecture / interview' },
];

export default function MentorBookingPage() {
  const { mentorId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { data: mentor, isLoading, isError } = useGetMentorByIdQuery(mentorId);
  const [bookSession, { isLoading: isBooking }] = useBookSessionMutation();

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [duration, setDuration] = useState(45);
  const [sessionMode, setSessionMode] = useState('online');
  const [agenda, setAgenda] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedSession, setConfirmedSession] = useState(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl py-16 text-center text-sm text-ink-500">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-violet-600 border-t-transparent mb-3" />
        Loading booking availability...
      </div>
    );
  }

  if (isError || !mentor) {
    return (
      <div className="mx-auto max-w-4xl py-16 text-center">
        <h2 className="font-display text-xl font-semibold text-ink-900">Mentor not found</h2>
        <p className="mt-2 text-sm text-ink-500">The mentor profile you are trying to book with is unavailable.</p>
        <Link to="/mentors" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:underline">
          <ArrowLeft size={16} /> Back to Mentorship Marketplace
        </Link>
      </div>
    );
  }

  const mentorUser = mentor.user || {};
  const fullName = `${mentorUser.firstName || ''} ${mentorUser.lastName || ''}`.trim() || 'Mentor';
  const initials = `${mentorUser.firstName?.[0] || 'M'}${mentorUser.lastName?.[0] || ''}`.toUpperCase();
  const isSelf = String(mentorUser._id) === String(currentUser?._id || currentUser?.id);

  if (isSelf) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <AlertCircle size={36} className="mx-auto text-amber-500 mb-3" />
        <h2 className="font-display text-lg font-semibold text-ink-900">You cannot book a session with yourself</h2>
        <p className="mt-1 text-sm text-ink-500">Please browse other industry mentors on the marketplace.</p>
        <Link to="/mentors" className="mt-4 inline-block font-semibold text-violet-700 hover:underline">
          Browse Marketplace →
        </Link>
      </div>
    );
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setBookingError('Please select an available date and time slot from the calendar.');
      return;
    }

    setBookingError('');

    try {
      const fullAgenda = [agenda.trim(), additionalNotes.trim()].filter(Boolean).join('\n\nAdditional Notes: ') || '1-on-1 mentorship session';

      const res = await bookSession({
        mentorId: mentor._id,
        scheduledAt: selectedSlot.dateTime.toISOString(),
        durationMinutes: duration,
        agenda: fullAgenda,
      }).unwrap();

      setConfirmedSession(res);
      setBookingSuccess(true);
    } catch (err) {
      setBookingError(err?.data?.message || 'Could not schedule session. Please select another slot.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={`/mentors/${mentor._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-violet-700 transition"
        >
          <ArrowLeft size={15} /> Back to {fullName}'s Profile
        </Link>
        <span className="text-xs font-medium text-ink-400">Step 1 of 1 · Booking Confirmation</span>
      </div>

      {bookingSuccess ? (
        /* Booking Success Confirmation Card */
        <section className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50/80 via-white to-emerald-50/60 p-8 text-center shadow-lg">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-teal-600 text-white shadow-md">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-ink-900">
            Mentorship Session Confirmed!
          </h2>
          <p className="mt-2 text-sm text-ink-600 max-w-lg mx-auto">
            Your 1-on-1 session with <strong>{fullName}</strong> is scheduled. We have sent an email confirmation and notified your mentor.
          </p>

          <div className="mt-6 mx-auto max-w-md rounded-2xl border border-ink-100 bg-white p-5 text-left shadow-sm space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-ink-50">
              <span className="text-xs text-ink-500">Mentor</span>
              <span className="text-xs font-semibold text-ink-900">{fullName}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-ink-50">
              <span className="text-xs text-ink-500">Date & Time</span>
              <span className="text-xs font-semibold text-violet-700">
                {new Date(selectedSlot?.dateTime).toLocaleString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-ink-50">
              <span className="text-xs text-ink-500">Duration</span>
              <span className="text-xs font-semibold text-ink-900">{duration} minutes</span>
            </div>
            {agenda && (
              <div className="pt-1">
                <span className="text-xs text-ink-500 block mb-0.5">Topic</span>
                <span className="text-xs text-ink-800 line-clamp-2">{agenda}</span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/mentors"
              className="rounded-xl border border-ink-200 bg-white px-5 py-2.5 text-xs font-semibold text-ink-800 shadow-sm hover:bg-ink-50 transition"
            >
              Browse More Mentors
            </Link>
            <Button
              variant="accent"
              className="py-2.5 px-6 text-xs"
              onClick={() => navigate('/mentors', { state: { tab: 'sessions' } })}
            >
              <CalendarDays size={14} /> View My Sessions
            </Button>
          </div>
        </section>
      ) : (
        /* Booking Workflow Form */
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Left Column: Mentor Overview Summary Card */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-card space-y-4">
              <div className="flex items-center gap-3.5">
                {mentorUser.profile?.avatar ? (
                  <img
                    src={mentorUser.profile.avatar}
                    alt={fullName}
                    className="h-14 w-14 rounded-2xl object-cover ring-2 ring-violet-200"
                  />
                ) : (
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 font-display text-lg font-bold text-white shadow-sm">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-ink-900 truncate">
                    {fullName}
                  </h3>
                  <p className="text-xs text-ink-500 truncate">{mentor.designation || 'Mentor'}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-amber-700">
                    <Star size={12} className="fill-amber-500 text-amber-500" />
                    <span className="font-semibold">{Number(mentor.rating || 0).toFixed(1)}</span>
                    <span className="text-[11px] text-ink-400">({mentor.totalReviews || 0} reviews)</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-ink-50/70 p-3 text-xs text-ink-600 space-y-1.5 border border-ink-100/60">
                {mentor.company?.name && (
                  <p className="flex items-center gap-1.5">
                    <Building2 size={13} className="text-violet-600" /> {mentor.company.name}
                  </p>
                )}
                {mentor.college?.name && (
                  <p className="flex items-center gap-1.5">
                    <GraduationCap size={13} className="text-violet-600" /> {mentor.college.name}
                  </p>
                )}
                <p className="flex items-center gap-1.5">
                  <Clock3 size={13} className="text-teal-600" /> {mentor.experienceYears || 0}+ Years Industry Experience
                </p>
              </div>

              {/* Expertise tags */}
              <div>
                <p className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider mb-2">Expertise</p>
                <div className="flex flex-wrap gap-1.5">
                  {(mentor.expertise || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Guarantees */}
              <div className="pt-3 border-t border-ink-50 space-y-2 text-[11px] text-ink-500">
                <p className="flex items-center gap-1.5 text-teal-700 font-medium">
                  <CheckCircle2 size={13} /> 100% Free academic mentorship
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock3 size={13} /> Automatic calendar notifications & reminders
                </p>
              </div>
            </div>
          </aside>

          {/* Right Column: Interactive Scheduling Form */}
          <form onSubmit={handleBookingSubmit} className="space-y-6">
            {/* Step 1: Duration & Mode Selection */}
            <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-sm space-y-4">
              <h3 className="font-display text-sm font-semibold text-ink-900 flex items-center gap-2">
                <Clock3 size={16} className="text-violet-600" /> 1. Select Session Duration
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {DURATIONS.map((dur) => (
                  <button
                    key={dur.minutes}
                    type="button"
                    onClick={() => setDuration(dur.minutes)}
                    className={`rounded-xl p-3 text-left transition border ${
                      duration === dur.minutes
                        ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-500'
                        : 'border-ink-100 bg-white hover:border-violet-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-ink-900">{dur.label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-500">{dur.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Slot Selection Calendar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-ink-900 flex items-center gap-2">
                  <CalendarDays size={16} className="text-violet-600" /> 2. Pick Date & Available Time Slot
                </h3>
                {selectedSlot && (
                  <span className="text-xs font-semibold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">
                    Selected: {new Date(selectedSlot.dateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {selectedSlot.time}
                  </span>
                )}
              </div>

              <Calendar
                availability={mentor.availability || []}
                selectedSlot={selectedSlot}
                onSelectSlot={(slot) => {
                  setSelectedSlot(slot);
                  setBookingError('');
                }}
              />
            </div>

            {/* Step 3: Agenda & Preparation */}
            <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-sm space-y-4">
              <h3 className="font-display text-sm font-semibold text-ink-900 flex items-center gap-2">
                <Sparkles size={16} className="text-violet-600" /> 3. What would you like to cover?
              </h3>

              {/* Quick Template Chips */}
              <div>
                <p className="text-xs text-ink-500 mb-2">Common session topics:</p>
                <div className="flex flex-wrap gap-1.5">
                  {AGENDA_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl}
                      type="button"
                      onClick={() => setAgenda(tmpl)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        agenda === tmpl
                          ? 'bg-violet-700 text-white'
                          : 'bg-ink-50 text-ink-700 hover:bg-violet-50 hover:text-violet-800'
                      }`}
                    >
                      + {tmpl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 mb-1">
                  Session Topic / Main Objective
                </label>
                <input
                  type="text"
                  required
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="e.g., Guidance on React state management or Mock placement interview"
                  className="w-full rounded-xl border border-ink-100 bg-white p-3 text-xs text-ink-900 placeholder-ink-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 mb-1">
                  Additional Context or Project Links (optional)
                </label>
                <textarea
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Share a GitHub repository URL, specific questions, or resume draft link..."
                  className="w-full rounded-xl border border-ink-100 bg-white p-3 text-xs text-ink-900 placeholder-ink-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 resize-none"
                />
              </div>
            </div>

            {bookingError && (
              <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-700 border border-red-200">
                <AlertCircle size={16} className="shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            {/* Confirm Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <Link
                to={`/mentors/${mentor._id}`}
                className="text-xs font-semibold text-ink-600 hover:text-ink-900 transition"
              >
                Cancel and return to profile
              </Link>

              <Button
                type="submit"
                variant="accent"
                className="w-full sm:w-auto py-3 px-8 text-sm"
                disabled={!selectedSlot || isBooking}
              >
                {isBooking ? (
                  'Scheduling session...'
                ) : (
                  <>
                    <CalendarDays size={16} /> Confirm Mentorship Booking
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
