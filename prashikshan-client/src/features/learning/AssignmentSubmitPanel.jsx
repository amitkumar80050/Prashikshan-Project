import { useState } from 'react';
import { useGetMySubmissionQuery, useSubmitAssignmentMutation } from './learningApi';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';

export default function AssignmentSubmitPanel({ assignment, courseId }) {
  const { data: submission, isLoading } = useGetMySubmissionQuery(assignment._id);
  const [submitAssignment, { isLoading: isSubmitting }] = useSubmitAssignmentMutation();
  const [fileUrl, setFileUrl] = useState('');

  if (isLoading) return <p className="text-ink-500">Loading…</p>;

  if (submission) {
    return (
      <div className="text-sm">
        <div className="mb-2 flex items-center gap-2">
          <StatusBadge status={submission.status} />
          {submission.isLate && <span className="text-xs text-red-600">Submitted late</span>}
        </div>
        <a href={submission.fileUrl} target="_blank" rel="noreferrer" className="text-ink-500 underline">
          View your submission
        </a>
        {submission.status === 'graded' && (
          <p className="mt-2 text-teal-600">
            Grade: {submission.marksAwarded}/{assignment.maxMarks}
            {submission.feedback ? ` — ${submission.feedback}` : ''}
          </p>
        )}
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitAssignment({ assignmentId: assignment._id, fileUrl, courseId }).unwrap();
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={fileUrl}
        onChange={(e) => setFileUrl(e.target.value)}
        placeholder="Link to your submission file"
        required
        className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
      />
      <Button type="submit" variant="accent" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting…' : 'Submit'}
      </Button>
    </form>
  );
}