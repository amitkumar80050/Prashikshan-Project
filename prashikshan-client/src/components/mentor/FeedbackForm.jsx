import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAiSummarizeMentorSessionMutation } from '../../features/mentor/mentorApi';

export default function FeedbackForm({ onSubmit, submitting = false, topic = '' }) {
  const [rating, setRating] = useState(5);
  const [strengths, setStrengths] = useState('');
  const [improvements, setImprovements] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [summarizeAi, { isLoading: summarizing }] = useAiSummarizeMentorSessionMutation();

  const handleAiSummary = async () => {
    try {
      const res = await summarizeAi({ notes: `${strengths} ${improvements}`, topic }).unwrap();
      if (res?.actionItems?.length) {
        setActionItems(res.actionItems.map((i) => `• ${i}`).join('\n'));
      }
      if (!strengths && res?.summary) {
        setStrengths(res.summary);
      }
    } catch {
      // graceful fallback
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      rating: Number(rating),
      strengths,
      improvements,
      actionItems: actionItems.split('\n').map((s) => s.replace(/^•\s*/, '').trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">Structured Mentorship Feedback</h3>
        <button
          type="button"
          disabled={summarizing}
          onClick={handleAiSummary}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-300"
        >
          <Sparkles size={13} /> {summarizing ? 'Drafting...' : 'AI Action-Item Recap'}
        </button>
      </div>

      <label className="block">
        <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Session Readiness Rating (1–5)</span>
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} / 5</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Key Strengths *</span>
        <textarea
          required
          rows={2}
          value={strengths}
          onChange={(e) => setStrengths(e.target.value)}
          placeholder="What did the mentee demonstrate well?"
          className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Areas to Improve</span>
        <textarea
          rows={2}
          value={improvements}
          onChange={(e) => setImprovements(e.target.value)}
          placeholder="Concrete technical or communication gaps to address"
          className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Next-Step Action Items (one per line)</span>
        <textarea
          rows={3}
          value={actionItems}
          onChange={(e) => setActionItems(e.target.value)}
          placeholder="• Practice 3 graph traversal problems..."
          className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
      >
        {submitting ? 'Submitting Feedback...' : 'Submit Feedback'}
      </button>
    </form>
  );
}
