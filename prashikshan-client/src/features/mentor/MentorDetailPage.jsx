import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Award,
  Clock3,
  Calendar as CalendarIcon,
  Send,
  Linkedin,
  Building2,
  GraduationCap,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  useGetMentorByIdQuery,
  useBookSessionMutation,
  useRequestMentorMutation,
} from './mentorApi';
import useAuth from '../../hooks/useAuth';
import Calendar from './components/Calendar';
import ReviewList from './components/ReviewList';
import ReviewForm from './components/ReviewForm';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

export default function MentorDetailPage() {
  const { mentorId } = useParams();
  const { user: currentUser } = useAuth();
  const { data: mentor, isLoading, isError, refetch } = useGetMentorByIdQuery(mentorId);
  const [bookSession, { isLoading: isBooking }] = useBookSessionMutation();
  const [requestMentor, { isLoading: isRequesting }] = useRequestMentorMutation();

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [agenda, setAgenda] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestGoals, setRequestGoals] = useState('');
  const [requestNotice, setRequestNotice] = useState('');

  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl py-12 text-center text-sm text-ink-500">
        Loading mentor profile...
      </div>
    );
  }

  if (isError || !mentor) {
    return (
      <div className="mx-auto max-w-5xl py-12 text-center">
        <h2 className="font-display text-xl font-semibold text-ink-900">Mentor not found</h2>
        <p className="mt-2 text-sm text-ink-500">The profile you are looking for is unavailable or does not exist.</p>
        <Link to="/mentors" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:underline">
          <ArrowLeft size={16} /> Back to Mentorship Marketplace
        </Link>
      </div>
    );
  }

  const mentorUser = mentor.user || {};
  const fullName = `${mentorUser.firstName || ''} ${mentorUser.lastName || ''}`.trim() || 'Mentor';
  const initials = `${mentorUser.firstName?.[0] || 'M'}${mentorUser.lastName?.[0] || ''}`.toUpperCase();
  const rating = Number(mentor.rating || 0).toFixed(1);
  const totalReviews = mentor.totalReviews || 0;
  const isSelf = String(mentorUser._id) === String(currentUser?._id || currentUser?.id);

  const handleBook = async () => {
    if (!selectedSlot) return;
    setBookingError('');
    setBookingSuccess('');

    try {
      await bookSession({
        mentorId: mentor._id,
        scheduledAt: selectedSlot.dateTime.toISOString(),
        durationMinutes: selectedSlot.durationMinutes || 45,
        agenda: agenda.trim() || '1-on-1 Mentorship session',
      }).unwrap();

      setBookingSuccess(
        `Session confirmed for ${new Date(selectedSlot.dateTime).toLocaleDateString()} at ${new Date(selectedSlot.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}!`
      );
      setSelectedSlot(null);
      setAgenda('');
    } catch (err) {
      setBookingError(err?.data?.message || 'Could not complete booking. Please try another slot.');
    }
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setRequestNotice('');

    try {
      const goalsList = requestGoals
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);

      await requestMentor({
        mentorId: mentorUser._id || mentor._id,
        message: requestMessage.trim(),
        goals: goalsList,
      }).unwrap();

      setRequestNotice(`Mentorship request successfully sent to ${fullName}!`);
      setTimeout(() => {
        setRequestModalOpen(false);
        setRequestMessage('');
        setRequestGoals('');
      }, 1500);
    } catch (err) {
      setRequestNotice(err?.data?.message || 'Unable to send request. You may already have an active request.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Back button */}
      <Link
        to="/mentors"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-violet-700 transition"
      >
        <ArrowLeft size={15} /> Back to Mentorship Marketplace
      </Link>

      {/* Hero Profile Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-6 md:p-8 text-white shadow-xl">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            {mentorUser.profile?.avatar ? (
              <img
                src={mentorUser.profile.avatar}
                alt={fullName}
                className="h-20 w-20 md:h-24 md:w-24 shrink-0 rounded-2xl object-cover ring-4 ring-white/10"
              />
            ) : (
              <div className="grid h-20 w-20 md:h-24 md:w-24 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 font-display text-2xl font-bold text-white shadow-inner ring-4 ring-white/10">
                {initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl md:text-3xl font-semibold text-white">
                  {fullName}
                </h1>
                <Link
                  to={`/mentors/${mentor._id}/reviews`}
                  className="flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 border border-amber-400/30 hover:bg-amber-400/30 transition"
                  title="View all reviews & rating breakdown"
                >
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {rating} ({totalReviews} reviews) →
                </Link>
              </div>

              <p className="mt-1 text-sm text-indigo-100 font-medium">
                {mentor.designation || mentor.department || 'Senior Industry Mentor'}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-indigo-200">
                {mentor.company?.name && (
                  <span className="flex items-center gap-1">
                    <Building2 size={13} /> {mentor.company.name}
                  </span>
                )}
                {mentor.college?.name && (
                  <span className="flex items-center gap-1">
                    <GraduationCap size={13} /> {mentor.college.name}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Award size={13} /> {mentor.experienceYears || 0}+ Years Experience
                </span>
                <span className="flex items-center gap-1">
                  <Clock3 size={13} /> Max {mentor.maxStudentsCapacity || 15} Mentees
                </span>
              </div>
            </div>
          </div>

          {!isSelf && (
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <Link
                to={`/mentors/${mentor._id}/book`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-ink-950 shadow-md hover:bg-amber-300 transition"
              >
                <CalendarIcon size={16} /> Book 1-on-1 Session
              </Link>
              <button
                type="button"
                onClick={() => setRequestModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 py-2.5 px-4 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <Send size={15} /> Request Mentorship
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Details Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left Column: About, Expertise, and Reviews */}
        <div className="space-y-6">
          {/* About / Bio */}
          <div className="rounded-2xl border border-ink-100 bg-paper p-6 shadow-sm">
            <h2 className="font-display text-base font-semibold text-ink-900">About Mentor</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-700 whitespace-pre-line">
              {mentor.bio ||
                `${fullName} is an active mentor on Prashikshan, guiding students through practical project challenges, industry skill acquisition, and career placement preparation.`}
            </p>

            {mentor.linkedin && (
              <a
                href={mentor.linkedin}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline"
              >
                <Linkedin size={14} /> View LinkedIn Profile
              </a>
            )}
          </div>

          {/* Core Expertise */}
          <div className="rounded-2xl border border-ink-100 bg-paper p-6 shadow-sm">
            <h2 className="font-display text-base font-semibold text-ink-900">Expertise & Topics</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(mentor.expertise || []).map((exp) => (
                <span
                  key={exp}
                  className="rounded-full border border-violet-200 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-800"
                >
                  {exp}
                </span>
              ))}
            </div>
          </div>

          {/* Reviews List */}
          <ReviewList
            mentorId={mentor._id}
            averageRating={mentor.rating}
            totalReviews={mentor.totalReviews}
            canReview={!isSelf}
            onWriteReview={() => setReviewModalOpen(true)}
          />
        </div>

        {/* Right Column: Interactive Booking Calendar */}
        <div id="booking-calendar-section" className="space-y-4">
          <Calendar
            availability={mentor.availability || []}
            selectedSlot={selectedSlot}
            onSelectSlot={(slot) => {
              setSelectedSlot(slot);
              setBookingSuccess('');
              setBookingError('');
            }}
          />

          {/* Booking Confirmation Box */}
          {selectedSlot && (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-5 shadow-sm space-y-3">
              <h4 className="font-display text-sm font-semibold text-violet-950 flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-violet-700" />
                Selected: {new Date(selectedSlot.dateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {selectedSlot.time}
              </h4>

              <label className="block text-xs font-medium text-violet-900">
                Session Focus / Agenda (optional)
                <textarea
                  rows={2}
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="e.g. Code review for React project, resume feedback..."
                  className="mt-1 w-full rounded-xl border border-violet-200 bg-white p-2.5 text-xs text-ink-900 outline-none focus:border-violet-500"
                />
              </label>

              <Button
                variant="accent"
                className="w-full justify-center py-2.5 text-xs"
                disabled={isBooking}
                onClick={handleBook}
              >
                {isBooking ? 'Confirming...' : 'Confirm Session Booking'}
              </Button>
            </div>
          )}

          {bookingSuccess && (
            <div className="rounded-xl bg-teal-50 p-4 border border-teal-200 text-xs text-teal-800">
              <p className="font-semibold">{bookingSuccess}</p>
              <Link to="/mentors" className="mt-2 inline-block font-medium underline">
                View your scheduled sessions →
              </Link>
            </div>
          )}

          {bookingError && (
            <div className="rounded-xl bg-red-50 p-4 border border-red-200 text-xs text-red-700">
              {bookingError}
            </div>
          )}
        </div>
      </div>

      {/* Request Mentorship Modal */}
      <Modal open={requestModalOpen} onClose={() => setRequestModalOpen(false)} title={`Request Mentorship with ${fullName}`}>
        <form onSubmit={handleSendRequest} className="space-y-4">
          {requestNotice && (
            <p className="rounded-xl bg-violet-50 p-3 text-xs font-medium text-violet-800 border border-violet-200">
              {requestNotice}
            </p>
          )}
          <label className="block text-xs font-semibold text-ink-700">
            Introduce yourself & your expectations
            <textarea
              required
              rows={3}
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Tell the mentor what background you have and what you would like to achieve..."
              className="mt-1 w-full rounded-xl border border-ink-100 p-3 text-xs outline-none focus:border-violet-500"
            />
          </label>

          <label className="block text-xs font-semibold text-ink-700">
            Your Goals <span className="font-normal text-ink-400">(comma-separated)</span>
            <input
              value={requestGoals}
              onChange={(e) => setRequestGoals(e.target.value)}
              placeholder="e.g. Master React, Prepare for tech interviews, Portfolio review"
              className="mt-1 w-full rounded-xl border border-ink-100 p-2.5 text-xs outline-none focus:border-violet-500"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-ink-50">
            <button
              type="button"
              onClick={() => setRequestModalOpen(false)}
              className="rounded-xl border border-ink-100 px-4 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50"
            >
              Cancel
            </button>
            <Button variant="accent" type="submit" disabled={isRequesting}>
              <Send size={14} /> {isRequesting ? 'Sending...' : 'Send Request'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title={`Rate & Review ${fullName}`}>
        <ReviewForm
          mentorId={mentor._id}
          mentorName={fullName}
          onSuccess={() => {
            setReviewModalOpen(false);
            refetch();
          }}
          onCancel={() => setReviewModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
