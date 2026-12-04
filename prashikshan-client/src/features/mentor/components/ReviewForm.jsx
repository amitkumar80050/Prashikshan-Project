import { useState } from 'react';
import { Star, Send, X, CheckCircle, Sparkles } from 'lucide-react';
import { useCreateMentorReviewMutation } from '../mentorApi';
import Button from '../../../components/Button';

const RATING_LABELS = {
  1: '1 star - Needs Improvement',
  2: '2 stars - Fair guidance',
  3: '3 stars - Good session',
  4: '4 stars - Very helpful',
  5: '5 stars - Exceptional mentor!',
};

const STRENGTH_OPTIONS = [
  'Practical Insights',
  'Code Review',
  'Clear Communication',
  'Career Roadmap',
  'Mock Interviewing',
  'Project Architecture',
  'Encouraging & Patient',
];

export default function ReviewForm({ mentorId, mentorName, onSuccess, onCancel }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedStrengths, setSelectedStrengths] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  const [createReview, { isLoading: isSubmitting }] = useCreateMentorReviewMutation();

  const toggleStrength = (tag) => {
    setSelectedStrengths((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (comment.trim().length < 5) {
      setErrorMessage('Please write a brief comment (at least 5 characters).');
      return;
    }

    try {
      await createReview({
        mentorId,
        rating: Number(rating),
        comment: comment.trim(),
        strengths: selectedStrengths,
      }).unwrap();

      onSuccess?.();
    } catch (err) {
      setErrorMessage(
        err?.data?.message ||
          'Could not submit review. Note: You can only review mentors you have had sessions or connected with.'
      );
    }
  };

  const displayRating = hoverRating || rating;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700 leading-relaxed border border-red-200">
          {errorMessage}
        </div>
      )}

      {/* Star Selector */}
      <div>
        <label className="block text-xs font-semibold text-ink-700 mb-1">
          Your Rating for {mentorName || 'this Mentor'}
        </label>
        <div className="flex items-center gap-1.5 py-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                size={26}
                className={`transition-colors ${
                  star <= displayRating
                    ? 'text-amber-500 fill-amber-500'
                    : 'text-ink-200'
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-semibold text-amber-700">
            {RATING_LABELS[displayRating]}
          </span>
        </div>
      </div>

      {/* Strengths Tags */}
      <div>
        <label className="block text-xs font-semibold text-ink-700 mb-1.5 flex items-center gap-1">
          <Sparkles size={13} className="text-violet-600" /> Key Strengths (optional)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {STRENGTH_OPTIONS.map((tag) => {
            const isSelected = selectedStrengths.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleStrength(tag)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  isSelected
                    ? 'bg-violet-700 text-white shadow-sm'
                    : 'bg-ink-50 text-ink-700 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detailed Comment */}
      <div>
        <label className="block text-xs font-semibold text-ink-700 mb-1">
          Written Feedback & Experience
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
          maxLength={2000}
          placeholder="Share how this mentor helped you, what you learned, or what you worked on together..."
          className="w-full rounded-xl border border-ink-100 p-3 text-xs text-ink-900 placeholder-ink-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 resize-none"
        />
        <p className="mt-1 text-right text-[10px] text-ink-400">
          {comment.length} / 2000 characters
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-ink-50">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-ink-100 px-4 py-2 text-xs font-semibold text-ink-600 hover:bg-ink-50 transition"
          >
            Cancel
          </button>
        )}
        <Button variant="accent" type="submit" disabled={isSubmitting} className="py-2 px-4 text-xs">
          <Send size={13} /> {isSubmitting ? 'Submitting...' : 'Post Review'}
        </Button>
      </div>
    </form>
  );
}
