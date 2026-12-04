import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Calendar,
  Building2,
  GraduationCap,
  Award,
  Filter,
  CheckCircle2,
  AlertCircle,
  EyeOff,
  Eye,
} from 'lucide-react';
import {
  useGetMentorByIdQuery,
  useGetMentorReviewsQuery,
  useCheckReviewEligibilityQuery,
  useModerateReviewMutation,
} from './mentorApi';
import useAuth from '../../hooks/useAuth';
import ReviewForm from './components/ReviewForm';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

export default function MentorReviewsPage() {
  const { mentorId } = useParams();
  const { user: currentUser } = useAuth();
  const { data: mentor, isLoading: mentorLoading, refetch: refetchMentor } = useGetMentorByIdQuery(mentorId);
  const { data: reviewData, isLoading: reviewsLoading, refetch: refetchReviews } = useGetMentorReviewsQuery({ mentorId });
  const { data: eligibility } = useCheckReviewEligibilityQuery(mentorId, {
    skip: !currentUser || currentUser.role === 'mentor',
  });
  const [moderateReview, { isLoading: isModerating }] = useModerateReviewMutation();

  const [selectedRatingFilter, setSelectedRatingFilter] = useState('all');
  const [writeReviewOpen, setWriteReviewOpen] = useState(false);
  const [moderationNotice, setModerationNotice] = useState('');

  const isAdmin = ['super_admin', 'college_admin'].includes(currentUser?.role);
  const isMentorSelf = String(mentor?.user?._id) === String(currentUser?._id || currentUser?.id);

  const reviews = useMemo(() => reviewData?.reviews || [], [reviewData]);
  const meta = reviewData?.meta || {};
  const breakdown = meta.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const total = meta.total || mentor?.totalReviews || reviews.length;
  const avg = Number(meta.averageRating || mentor?.rating || 0).toFixed(1);

  // Filter reviews
  const filteredReviews = useMemo(() => {
    if (selectedRatingFilter === 'all') return reviews;
    return reviews.filter((r) => r.rating === Number(selectedRatingFilter));
  }, [reviews, selectedRatingFilter]);

  // Aggregate popular strengths tags
  const strengthCounts = useMemo(() => {
    const counts = {};
    reviews.forEach((r) => {
      (r.strengths || []).forEach((s) => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [reviews]);

  const handleToggleApproval = async (reviewId, currentApproved) => {
    try {
      await moderateReview({ reviewId, isApproved: !currentApproved }).unwrap();
      setModerationNotice(`Review has been ${!currentApproved ? 'approved and restored' : 'hidden from public view'}.`);
      refetchReviews();
      refetchMentor();
      setTimeout(() => setModerationNotice(''), 3000);
    } catch (err) {
      setModerationNotice(err?.data?.message || 'Could not moderate review.');
    }
  };

  if (mentorLoading) {
    return (
      <div className="mx-auto max-w-4xl py-16 text-center text-sm text-ink-500">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-violet-600 border-t-transparent mb-3" />
        Loading mentor reviews...
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="mx-auto max-w-4xl py-16 text-center">
        <h2 className="font-display text-xl font-semibold text-ink-900">Mentor not found</h2>
        <Link to="/mentors" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:underline">
          <ArrowLeft size={16} /> Back to Mentorship Marketplace
        </Link>
      </div>
    );
  }

  const mentorUser = mentor.user || {};
  const fullName = `${mentorUser.firstName || ''} ${mentorUser.lastName || ''}`.trim() || 'Mentor';

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      {/* Header and Back Link */}
      <div className="flex items-center justify-between">
        <Link
          to={`/mentors/${mentor._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-violet-700 transition"
        >
          <ArrowLeft size={15} /> Back to {fullName}'s Profile
        </Link>
        <span className="text-xs font-medium text-ink-400">Verified Reviews & Mentee Feedback</span>
      </div>

      {moderationNotice && (
        <div role="status" className="rounded-xl bg-teal-50 p-3 text-xs text-teal-800 border border-teal-200">
          {moderationNotice}
        </div>
      )}

      {/* Hero Reviews Rating Analytics Section */}
      <section className="rounded-3xl border border-ink-100 bg-paper p-6 md:p-8 shadow-card space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-ink-50">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
              <ShieldCheck size={14} className="text-violet-600" /> Trust & Quality Assurance
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-ink-900">
              Reviews for {fullName}
            </h1>
            <p className="mt-1 text-xs text-ink-500">
              {mentor.designation || 'Industry Mentor'} {mentor.company?.name ? `at ${mentor.company.name}` : ''}
            </p>
          </div>

          {!isMentorSelf && (
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <Link
                to={`/mentors/${mentor._id}/book`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-xs font-semibold text-ink-800 shadow-sm hover:bg-ink-50 transition"
              >
                <Calendar size={14} /> Book a Session
              </Link>
              <Button
                variant="accent"
                className="py-2.5 px-4 text-xs"
                onClick={() => setWriteReviewOpen(true)}
              >
                <MessageSquarePlus size={14} /> Write a Review
              </Button>
            </div>
          )}
        </div>

        {/* Big Rating Summary & Breakdown Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] items-center gap-8 rounded-2xl bg-ink-50/50 p-6">
          <div className="text-center md:border-r md:border-ink-100 md:pr-8">
            <span className="font-display text-5xl font-black text-ink-900">{avg}</span>
            <div className="flex items-center justify-center gap-1.5 my-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={18}
                  className={star <= Math.round(Number(avg)) ? 'text-amber-500 fill-amber-500' : 'text-ink-200'}
                />
              ))}
            </div>
            <p className="text-xs font-medium text-ink-500">Based on {total} verified review{total === 1 ? '' : 's'}</p>
          </div>

          <div className="space-y-2 flex-1">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = breakdown[stars] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={stars} className="flex items-center gap-3 text-xs text-ink-600">
                  <span className="w-14 text-right font-medium">{stars} Star{stars === 1 ? '' : 's'}</span>
                  <div className="h-2.5 flex-1 rounded-full bg-ink-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-[11px] text-ink-400 font-medium">{count} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Strengths Cloud */}
        {strengthCounts.length > 0 && (
          <div className="pt-4 border-t border-ink-50">
            <p className="text-xs font-semibold text-ink-700 flex items-center gap-1.5 mb-2.5">
              <Sparkles size={14} className="text-violet-600" /> Mentee-Highlighted Strengths:
            </p>
            <div className="flex flex-wrap gap-2">
              {strengthCounts.map(([strength, count]) => (
                <span
                  key={strength}
                  className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50/80 px-3 py-1 text-xs font-medium text-violet-800"
                >
                  ✓ {strength}
                  <span className="rounded-full bg-violet-200/70 px-1.5 py-0.2 text-[10px] font-bold text-violet-900">
                    {count}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Review Eligibility Banner for Students */}
      {eligibility && !eligibility.isEligible && !isMentorSelf && (
        <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4 text-xs text-violet-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="shrink-0 text-violet-700 mt-0.5" />
            <div>
              <p className="font-semibold">
                {eligibility.hasReviewed ? 'You have reviewed this mentor' : 'Eligibility Notice'}
              </p>
              <p className="mt-0.5 text-violet-700">{eligibility.reason}</p>
            </div>
          </div>
          {!eligibility.hasReviewed && (
            <Link
              to={`/mentors/${mentor._id}/book`}
              className="inline-flex items-center gap-1 rounded-xl bg-violet-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-violet-800 transition shrink-0"
            >
              <Calendar size={13} /> Book Session to Unlock
            </Link>
          )}
        </div>
      )}

      {/* Rating Filter Tabs & Review Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-ink-50">
          <div className="flex items-center gap-1 text-xs text-ink-600">
            <Filter size={14} className="text-ink-400" />
            <span className="font-semibold mr-1">Filter by:</span>
            {['all', '5', '4', '3', '2', '1'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRatingFilter(r)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  selectedRatingFilter === r
                    ? 'bg-ink-900 text-white'
                    : 'bg-white border border-ink-100 text-ink-700 hover:bg-ink-50'
                }`}
              >
                {r === 'all' ? 'All Reviews' : `${r} Star`}
              </button>
            ))}
          </div>

          <span className="text-xs text-ink-500 font-medium">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </span>
        </div>

        {reviewsLoading ? (
          <div className="py-12 text-center text-xs text-ink-400">Loading reviews...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center">
            <MessageSquarePlus size={28} className="mx-auto text-ink-300 mb-2" />
            <h3 className="font-display text-sm font-semibold text-ink-900">No reviews match this filter</h3>
            <p className="mt-1 text-xs text-ink-500">
              Try switching back to 'All Reviews' or submit your own review.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredReviews.map((rev) => {
              const reviewerName = `${rev.reviewer?.firstName || 'Student'} ${rev.reviewer?.lastName || ''}`.trim();
              const dateStr = new Date(rev.createdAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <article
                  key={rev._id}
                  className={`rounded-2xl border bg-paper p-5 shadow-sm transition ${
                    rev.isApproved === false
                      ? 'border-red-200 bg-red-50/30'
                      : 'border-ink-100 hover:border-violet-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {rev.reviewer?.profile?.avatar ? (
                        <img
                          src={rev.reviewer.profile.avatar}
                          alt={reviewerName}
                          className="h-10 w-10 rounded-full object-cover ring-2 ring-violet-100"
                        />
                      ) : (
                        <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
                          {reviewerName[0]}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-ink-900">{reviewerName}</p>
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800 border border-teal-200">
                            <CheckCircle2 size={11} className="text-teal-600" /> Verified Mentee
                          </span>
                        </div>
                        <p className="text-[11px] text-ink-400 mt-0.5">{dateStr}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={star <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-ink-200'}
                          />
                        ))}
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          disabled={isModerating}
                          onClick={() => handleToggleApproval(rev._id, rev.isApproved !== false)}
                          className={`inline-flex items-center gap-1 text-[11px] font-medium transition ${
                            rev.isApproved === false
                              ? 'text-teal-700 hover:underline'
                              : 'text-red-600 hover:underline'
                          }`}
                        >
                          {rev.isApproved === false ? (
                            <>
                              <Eye size={12} /> Restore Review
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} /> Hide Review (Moderate)
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-ink-700 whitespace-pre-line">
                    {rev.comment}
                  </p>

                  {rev.strengths?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-ink-50/70">
                      {rev.strengths.map((str) => (
                        <span
                          key={str}
                          className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[10px] font-medium text-violet-700 border border-violet-100"
                        >
                          ✓ {str}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Write Review Modal */}
      <Modal open={writeReviewOpen} onClose={() => setWriteReviewOpen(false)} title={`Rate & Review ${fullName}`}>
        <ReviewForm
          mentorId={mentor._id}
          mentorName={fullName}
          onSuccess={() => {
            setWriteReviewOpen(false);
            refetchReviews();
            refetchMentor();
          }}
          onCancel={() => setWriteReviewOpen(false)}
        />
      </Modal>
    </div>
  );
}
