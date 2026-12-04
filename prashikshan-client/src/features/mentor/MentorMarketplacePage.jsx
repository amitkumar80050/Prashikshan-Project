import { useMemo, useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Sparkles,
  CalendarDays,
  Send,
  Star,
  Users,
  Compass,
  Clock3,
  Calendar,
  CheckCircle2,
  Video,
  ExternalLink,
} from 'lucide-react';
import {
  useGetMentorMarketplaceQuery,
  useGetMentorRequestsQuery,
  useRequestMentorMutation,
  useGetMySessionsQuery,
  useRateMentorSessionMutation,
  useBookSessionMutation,
} from './mentorApi';
import useAuth from '../../hooks/useAuth';
import SearchFilter from './components/SearchFilter';
import MentorCard from './components/MentorCard';
import CalendarComponent from './components/Calendar';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

export default function MentorMarketplacePage() {
  const { user: currentUser } = useAuth();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [selectedExpertise, setSelectedExpertise] = useState('');
  const [minRating, setMinRating] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'marketplace'); // 'marketplace' | 'sessions' | 'requests'

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state?.tab]);

  const { data: response, isLoading, error } = useGetMentorMarketplaceQuery({
    search: search.trim() || undefined,
    expertise: selectedExpertise || undefined,
  });

  const { data: requests = [] } = useGetMentorRequestsQuery();
  const { data: sessions = [], refetch: refetchSessions } = useGetMySessionsQuery();

  const [requestMentor, { isLoading: sendingRequest }] = useRequestMentorMutation();
  const [bookSession, { isLoading: bookingSession }] = useBookSessionMutation();
  const [rateSession, { isLoading: ratingSession }] = useRateMentorSessionMutation();

  // Booking Modal State
  const [bookingMentor, setBookingMentor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingAgenda, setBookingAgenda] = useState('');
  const [bookingNotice, setBookingNotice] = useState('');
  const [bookingError, setBookingError] = useState('');

  // Request Modal State
  const [requestTargetMentor, setRequestTargetMentor] = useState(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestGoals, setRequestGoals] = useState('');
  const [requestNotice, setRequestNotice] = useState('');

  // Feedback Modal State
  const [feedbackSession, setFeedbackSession] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');

  const [globalNotice, setGlobalNotice] = useState('');

  // Filter mentors locally for minRating and availableOnly
  const rawMentors = useMemo(() => response || [], [response]);
  const filteredMentors = useMemo(() => {
    return rawMentors.filter((m) => {
      if (minRating && (m.rating || 0) < Number(minRating)) return false;
      if (availableOnly && m.isAvailable === false) return false;
      return true;
    });
  }, [rawMentors, minRating, availableOnly]);

  const handleBookingConfirm = async () => {
    if (!selectedSlot || !bookingMentor) return;
    setBookingError('');
    setBookingNotice('');

    try {
      await bookSession({
        mentorId: bookingMentor._id,
        scheduledAt: selectedSlot.dateTime.toISOString(),
        durationMinutes: selectedSlot.durationMinutes || 45,
        agenda: bookingAgenda.trim() || '1-on-1 mentorship session',
      }).unwrap();

      setBookingNotice('Session booked successfully! Check your Sessions tab.');
      refetchSessions();
      setTimeout(() => {
        setBookingMentor(null);
        setSelectedSlot(null);
        setBookingAgenda('');
      }, 1500);
    } catch (err) {
      setBookingError(err?.data?.message || 'Could not schedule session. Please select another slot.');
    }
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setRequestNotice('');

    try {
      const goalsList = requestGoals.split(',').map((g) => g.trim()).filter(Boolean);
      await requestMentor({
        mentorId: requestTargetMentor.user?._id || requestTargetMentor._id,
        message: requestMessage.trim(),
        goals: goalsList,
      }).unwrap();

      setRequestNotice(`Mentorship request submitted to ${requestTargetMentor.user?.firstName || 'Mentor'}!`);
      setTimeout(() => {
        setRequestTargetMentor(null);
        setRequestMessage('');
        setRequestGoals('');
      }, 1500);
    } catch (err) {
      setRequestNotice(err?.data?.message || 'Unable to submit request.');
    }
  };

  const submitRating = async () => {
    try {
      await rateSession({
        sessionId: feedbackSession._id,
        rating: Number(rating),
        feedback,
      }).unwrap();
      setFeedbackSession(null);
      setFeedback('');
      setGlobalNotice('Thank you! Your feedback has been saved and shared with your mentor.');
      refetchSessions();
    } catch (err) {
      setGlobalNotice(err?.data?.message || 'Could not save session feedback.');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-7 text-white shadow-xl md:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-violet-200">
              <Sparkles size={13} className="text-amber-300" /> Module 27 · Mentorship Marketplace
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Learn from Industry Mentors.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-indigo-100/90 sm:text-base">
              Discover top engineers, researchers, and tech leads. Book 1-on-1 coaching sessions, request continuous mentorship, and accelerate your career.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('marketplace')}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === 'marketplace'
                  ? 'bg-white text-ink-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Compass size={14} className="inline mr-1.5" /> Explore ({filteredMentors.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === 'sessions'
                  ? 'bg-white text-ink-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <CalendarDays size={14} className="inline mr-1.5" /> My Sessions ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('requests')}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === 'requests'
                  ? 'bg-white text-ink-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Send size={14} className="inline mr-1.5" /> Requests ({requests.length})
            </button>
          </div>
        </div>
      </section>

      {globalNotice && (
        <div role="status" className="flex items-center justify-between rounded-xl bg-teal-50 px-4 py-3 text-xs font-medium text-teal-800 border border-teal-200">
          <span>{globalNotice}</span>
          <button type="button" onClick={() => setGlobalNotice('')} className="underline text-teal-900 ml-3">
            Dismiss
          </button>
        </div>
      )}

      {/* Tab: Marketplace */}
      {activeTab === 'marketplace' && (
        <div className="space-y-6">
          <SearchFilter
            search={search}
            onSearchChange={setSearch}
            selectedExpertise={selectedExpertise}
            onExpertiseChange={setSelectedExpertise}
            minRating={minRating}
            onMinRatingChange={setMinRating}
            availableOnly={availableOnly}
            onAvailableOnlyChange={setAvailableOnly}
            onReset={() => {
              setSearch('');
              setSelectedExpertise('');
              setMinRating('');
              setAvailableOnly(false);
            }}
            totalCount={filteredMentors.length}
          />

          {error && (
            <div role="alert" className="rounded-2xl bg-red-50 p-4 text-xs text-red-700 border border-red-200">
              Could not load mentors from the network. Please refresh and try again.
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl border border-ink-100 bg-paper p-5" />
              ))}
            </div>
          ) : filteredMentors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center">
              <Compass size={32} className="mx-auto text-violet-400 mb-2" />
              <h3 className="font-display text-base font-semibold text-ink-900">No mentors match your filter</h3>
              <p className="mt-1 text-xs text-ink-500">
                Try loosening your filters, selecting a different expertise, or searching by generic keywords.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredMentors.map((mentor) => (
                <MentorCard
                  key={mentor._id}
                  mentor={mentor}
                  currentUserId={currentUser?._id || currentUser?.id}
                  onBook={(m) => setBookingMentor(m)}
                  onRequest={(m) => setRequestTargetMentor(m)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Sessions */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-ink-50">
            <h3 className="font-display text-base font-semibold text-ink-900 flex items-center gap-2">
              <CalendarDays size={18} className="text-violet-600" />
              Your Mentorship Sessions
            </h3>
            <span className="text-xs text-ink-500">{sessions.length} total sessions</span>
          </div>

          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center">
              <Calendar size={32} className="mx-auto text-ink-300 mb-2" />
              <h4 className="font-display text-sm font-semibold text-ink-900">No sessions scheduled</h4>
              <p className="mt-1 text-xs text-ink-500">Find a mentor in the marketplace to book your first 1-on-1 session.</p>
              <Button variant="accent" className="mt-4 text-xs" onClick={() => setActiveTab('marketplace')}>
                Explore Mentors
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sessions.map((session) => {
                const partner = session.mentor?._id === currentUser?._id ? session.mentee : session.mentor;
                const partnerName = partner ? `${partner.firstName} ${partner.lastName}` : 'Mentorship Partner';
                const scheduledDate = new Date(session.scheduledAt);

                return (
                  <article key={session._id} className="rounded-2xl border border-ink-100 bg-paper p-4 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-ink-900 truncate">{partnerName}</p>
                          <p className="text-[11px] text-ink-500 flex items-center gap-1 mt-0.5">
                            <Clock3 size={11} /> {scheduledDate.toLocaleDateString()} at {scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          session.status === 'completed'
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : session.status === 'cancelled'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-violet-50 text-violet-800 border border-violet-200'
                        }`}>
                          {session.status}
                        </span>
                      </div>

                      {session.agenda && (
                        <p className="mt-2 text-xs text-ink-600 line-clamp-2">
                          <strong>Agenda:</strong> {session.agenda}
                        </p>
                      )}

                      {session.notes && (
                        <div className="mt-2 rounded-xl bg-teal-50/70 p-2.5 text-[11px] text-teal-950 border border-teal-100">
                          <strong>Mentor Notes:</strong> {session.notes}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-ink-50 flex items-center justify-between">
                      {session.status === 'completed' && !session.rating && (
                        <Button
                          variant="outline"
                          className="py-1 px-2.5 text-xs"
                          onClick={() => {
                            setFeedbackSession(session);
                            setRating(5);
                          }}
                        >
                          <Star size={12} /> Rate Session
                        </Button>
                      )}
                      {session.rating && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Star size={12} className="fill-amber-500 text-amber-500" /> You rated {session.rating}/5
                        </span>
                      )}
                      {session.status === 'scheduled' && (
                        <span className="text-[11px] text-violet-700 font-medium">Session upcoming</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-ink-50">
            <h3 className="font-display text-base font-semibold text-ink-900 flex items-center gap-2">
              <Send size={16} className="text-violet-600" />
              Mentorship Requests
            </h3>
            <span className="text-xs text-ink-500">{requests.length} requests</span>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center text-xs text-ink-500">
              You have not submitted or received any mentorship requests yet.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {requests.map((req) => (
                <article key={req._id} className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-paper p-4 shadow-sm">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-ink-900">
                          {req.mentor?.firstName} {req.mentor?.lastName}
                        </p>
                        <p className="text-[11px] text-ink-400">
                          Submitted on {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        req.status === 'accepted'
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : req.status === 'declined'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {req.status}
                      </span>
                    </div>

                    {req.message && (
                      <p className="mt-2 text-xs text-ink-600 leading-relaxed bg-ink-50/50 p-2.5 rounded-xl">
                        "{req.message}"
                      </p>
                    )}

                    {req.goals?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {req.goals.map((g) => (
                          <span key={g} className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] text-violet-700">
                            • {g}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Booking Modal */}
      <Modal open={!!bookingMentor} onClose={() => setBookingMentor(null)} title={`Book Session with ${bookingMentor?.user?.firstName || 'Mentor'}`}>
        <div className="space-y-4">
          {bookingNotice && (
            <div className="rounded-xl bg-teal-50 p-3 text-xs text-teal-800 border border-teal-200">
              {bookingNotice}
            </div>
          )}
          {bookingError && (
            <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
              {bookingError}
            </div>
          )}

          <CalendarComponent
            availability={bookingMentor?.availability || []}
            selectedSlot={selectedSlot}
            onSelectSlot={(slot) => {
              setSelectedSlot(slot);
              setBookingNotice('');
              setBookingError('');
            }}
          />

          {selectedSlot && (
            <div className="rounded-xl bg-violet-50 p-3.5 border border-violet-200 space-y-2">
              <p className="text-xs font-semibold text-violet-950 flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-violet-700" />
                Slot: {new Date(selectedSlot.dateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {selectedSlot.time}
              </p>
              <input
                type="text"
                value={bookingAgenda}
                onChange={(e) => setBookingAgenda(e.target.value)}
                placeholder="What is your topic or agenda? (optional)"
                className="w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs outline-none focus:border-violet-500"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-ink-50">
            {bookingMentor && (
              <Link
                to={`/mentors/${bookingMentor._id}/book`}
                className="text-xs font-semibold text-violet-700 hover:underline flex items-center gap-1"
              >
                Open Full Scheduling Studio <ExternalLink size={12} />
              </Link>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setBookingMentor(null)}
                className="rounded-xl border border-ink-100 px-4 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50"
              >
                Cancel
              </button>
              <Button
                variant="accent"
                disabled={!selectedSlot || bookingSession}
                onClick={handleBookingConfirm}
                className="text-xs"
              >
                {bookingSession ? 'Booking...' : 'Confirm Booking'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Quick Request Mentorship Modal */}
      <Modal open={!!requestTargetMentor} onClose={() => setRequestTargetMentor(null)} title={`Request Mentorship with ${requestTargetMentor?.user?.firstName || 'Mentor'}`}>
        <form onSubmit={handleSendRequest} className="space-y-4">
          {requestNotice && (
            <div className="rounded-xl bg-violet-50 p-3 text-xs text-violet-800 border border-violet-200">
              {requestNotice}
            </div>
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
              onClick={() => setRequestTargetMentor(null)}
              className="rounded-xl border border-ink-100 px-4 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50"
            >
              Cancel
            </button>
            <Button variant="accent" type="submit" disabled={sendingRequest}>
              <Send size={13} /> {sendingRequest ? 'Sending...' : 'Send Request'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Session Feedback Modal */}
      <Modal open={!!feedbackSession} onClose={() => setFeedbackSession(null)} title="Rate Completed Session">
        <div className="space-y-4">
          <label className="block text-xs font-semibold text-ink-700">
            Session Rating
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="mt-1 w-full rounded-xl border border-ink-100 bg-white p-2.5 text-xs outline-none"
            >
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>
                  {s} Star{s === 1 ? '' : 's'} {s === 5 ? '– Outstanding' : s === 4 ? '– Very helpful' : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-ink-700">
            Note / Feedback for Mentor (optional)
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              maxLength={1000}
              placeholder="What went well? Any follow-up questions?"
              className="mt-1 w-full rounded-xl border border-ink-100 p-3 text-xs outline-none focus:border-violet-500"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-ink-50">
            <button
              type="button"
              onClick={() => setFeedbackSession(null)}
              className="rounded-xl border border-ink-100 px-4 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50"
            >
              Cancel
            </button>
            <Button variant="accent" disabled={ratingSession} onClick={submitRating}>
              {ratingSession ? 'Saving...' : 'Submit Feedback'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
