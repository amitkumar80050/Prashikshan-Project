import { useState } from 'react';
import { useGetMyMenteesQuery, useGiveFeedbackMutation, useGetMyGivenFeedbackQuery } from './mentorApi';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';

export default function FeedbackPage() {
  const { data: mentees = [] } = useGetMyMenteesQuery();
  const { data: feedbackData, isLoading } = useGetMyGivenFeedbackQuery({ page: 1, limit: 10 });
  const [giveFeedback, { isLoading: isSubmitting }] = useGiveFeedbackMutation();

  const [studentId, setStudentId] = useState('');
  const [rating, setRating] = useState(5);
  const [strengths, setStrengths] = useState('');
  const [areasToImprove, setAreasToImprove] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await giveFeedback({ studentId, rating: Number(rating), strengths, areasToImprove, comment }).unwrap();
    setStudentId('');
    setStrengths('');
    setAreasToImprove('');
    setComment('');
  };

  const columns = [
    { key: 'studentId', label: 'Mentee', render: (row) => row.studentId?.rollNumber || row.studentId },
    { key: 'rating', label: 'Rating' },
    { key: 'comment', label: 'Comment' },
    { key: 'createdAt', label: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900">Feedback</h1>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-card border border-ink-100 bg-paper p-5 shadow-card">
        <h2 className="font-display text-lg font-semibold text-ink-900">Give feedback</h2>

        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        >
          <option value="">Select a mentee…</option>
          {mentees.map((m) => (
            <option key={m._id} value={m._id}>
              {m.userId?.name} ({m.rollNumber})
            </option>
          ))}
        </select>

        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} star{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>

        <textarea
          value={strengths}
          onChange={(e) => setStrengths(e.target.value)}
          placeholder="Strengths"
          rows={2}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <textarea
          value={areasToImprove}
          onChange={(e) => setAreasToImprove(e.target.value)}
          placeholder="Areas to improve"
          rows={2}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="General comment"
          rows={2}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />

        <Button type="submit" variant="accent" disabled={!studentId || isSubmitting}>
          {isSubmitting ? 'Submitting…' : 'Submit feedback'}
        </Button>
      </form>

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold text-ink-900">Feedback history</h2>
        <DataTable columns={columns} rows={feedbackData?.items || []} meta={feedbackData?.meta} isLoading={isLoading} />
      </div>
    </div>
  );
}