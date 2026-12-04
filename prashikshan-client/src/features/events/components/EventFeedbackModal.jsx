import { useState } from 'react';
import { Star, X, ThumbsUp, ThumbsDown, Loader2 } from 'lucide-react';
import Button from '../../../components/Button';
import { useSubmitFeedbackMutation } from '../eventsApi';

export default function EventFeedbackModal({ eventId, eventTitle, onClose, onSuccess }) {
  const [submitFeedback, { isLoading }] = useSubmitFeedbackMutation();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [recommended, setRecommended] = useState(true);
  const [comment, setComment] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!rating) {
      setErrorMsg('Please select a star rating.');
      return;
    }

    try {
      await submitFeedback({
        id: eventId,
        rating,
        recommended,
        comment,
      }).unwrap();

      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to submit feedback.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-ink-100 bg-paper p-6 shadow-modal dark:border-ink-800 dark:bg-ink-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              Event Feedback & Review
            </h3>
            <p className="mt-0.5 line-clamp-1 text-xs text-ink-500">{eventTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Star Rating */}
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Overall Experience
            </label>
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    size={28}
                    className={`${
                      (hoverRating || rating) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-ink-300 dark:text-ink-600'
                    } transition-colors`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-ink-700 dark:text-ink-200">
                {hoverRating || rating} / 5
              </span>
            </div>
          </div>

          {/* Recommendation */}
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Would you recommend this session to peers?
            </label>
            <div className="mt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setRecommended(true)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                  recommended
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-ink-100 bg-paper text-ink-600 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900'
                }`}
              >
                <ThumbsUp size={15} /> Yes, highly!
              </button>
              <button
                type="button"
                onClick={() => setRecommended(false)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                  !recommended
                    ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'border-ink-100 bg-paper text-ink-600 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900'
                }`}
              >
                <ThumbsDown size={15} /> Could be better
              </button>
            </div>
          </div>

          {/* Review Text */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-ink-700 dark:text-ink-300">
              <label>Written Review</label>
              <span className="text-[11px] text-ink-400">{comment.length} / 1000</span>
            </div>
            <textarea
              rows={3}
              maxLength={1000}
              placeholder="What did you learn? Any highlights or feedback for the organizers/speakers?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
            />
          </div>

          {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

          {/* Submit */}
          <div className="flex items-center justify-end gap-2 border-t border-ink-100 pt-4 dark:border-ink-800">
            <Button variant="ghost" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="accent"
              size="sm"
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5"
            >
              {isLoading && <Loader2 size={14} className="animate-spin" />}
              Submit Review
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
