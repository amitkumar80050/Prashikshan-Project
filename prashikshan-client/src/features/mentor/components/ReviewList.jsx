import { Link } from 'react-router-dom';
import { Star, MessageSquarePlus, User, ThumbsUp, ArrowRight } from 'lucide-react';
import { useGetMentorReviewsQuery } from '../mentorApi';
import Button from '../../../components/Button';

export default function ReviewList({ mentorId, averageRating = 0, totalReviews = 0, onWriteReview, canReview = true }) {
  const { data, isLoading } = useGetMentorReviewsQuery({ mentorId });
  const reviews = data?.reviews || [];
  const breakdown = data?.meta?.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const total = data?.meta?.total || totalReviews || reviews.length;
  const avg = Number(data?.meta?.averageRating || averageRating || 0).toFixed(1);

  return (
    <div className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-sm space-y-6">
      {/* Header and Rating Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-ink-50">
        <div>
          <h3 className="font-display text-base font-semibold text-ink-900">
            Student Reviews & Feedback
          </h3>
          <p className="text-xs text-ink-500">Real feedback from sessions and project mentorship</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/mentors/${mentorId}/reviews`}
            className="text-xs font-semibold text-violet-700 hover:underline flex items-center gap-1"
          >
            All Reviews <ArrowRight size={13} />
          </Link>
          {canReview && onWriteReview && (
            <Button variant="outline" className="text-xs py-2 px-3" onClick={onWriteReview}>
              <MessageSquarePlus size={14} /> Write a Review
            </Button>
          )}
        </div>
      </div>

      {/* Rating Breakdown Bar Chart */}
      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] items-center gap-6 rounded-xl bg-ink-50/50 p-4">
        <div className="text-center md:border-r md:border-ink-100 md:pr-6">
          <div className="font-display text-4xl font-bold text-ink-900">{avg}</div>
          <div className="flex items-center justify-center gap-1 my-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={14}
                className={star <= Math.round(Number(avg)) ? 'text-amber-500 fill-amber-500' : 'text-ink-200'}
              />
            ))}
          </div>
          <p className="text-xs text-ink-500">{total} verified review{total === 1 ? '' : 's'}</p>
        </div>

        {/* Breakdown Bars */}
        <div className="space-y-1.5 flex-1">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = breakdown[stars] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={stars} className="flex items-center gap-2 text-xs text-ink-600">
                <span className="w-12 text-right font-medium">{stars} star</span>
                <div className="h-2 flex-1 rounded-full bg-ink-100 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[11px] text-ink-400">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {isLoading ? (
          <p className="text-center py-6 text-xs text-ink-400">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-100 p-8 text-center text-xs text-ink-500">
            No student reviews posted yet. Be the first to share your experience with this mentor!
          </div>
        ) : (
          reviews.map((rev) => {
            const revName = `${rev.reviewer?.firstName || 'Student'} ${rev.reviewer?.lastName || ''}`.trim();
            const revDate = new Date(rev.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
            return (
              <article key={rev._id} className="rounded-xl border border-ink-100 p-4 bg-white transition hover:border-violet-100">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {rev.reviewer?.profile?.avatar ? (
                      <img
                        src={rev.reviewer.profile.avatar}
                        alt={revName}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
                        {revName[0]}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-ink-900">{revName}</p>
                      <p className="text-[10px] text-ink-400">{revDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={12}
                        className={star <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-ink-200'}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-2 text-xs text-ink-700 leading-relaxed">{rev.comment}</p>

                {rev.strengths?.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {rev.strengths.map((tag) => (
                      <span key={tag} className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-medium text-violet-700">
                        ✓ {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {reviews.length > 0 && (
        <div className="pt-2 text-center border-t border-ink-50">
          <Link
            to={`/mentors/${mentorId}/reviews`}
            className="text-xs font-semibold text-violet-700 hover:underline inline-flex items-center gap-1"
          >
            Explore all {total} reviews & filter by ratings <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  );
}
