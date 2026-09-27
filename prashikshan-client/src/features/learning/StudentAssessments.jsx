import { useState } from 'react';
import { useGetAssessmentsForCourseQuery } from './learningApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import AssessmentAttempt from './AssessmentAttempt';

export default function StudentAssessments({ courseId }) {
  const { data: assessments = [], isLoading } = useGetAssessmentsForCourseQuery(courseId);
  const [attemptingId, setAttemptingId] = useState(null);

  if (isLoading) return <p className="text-ink-500">Loading assessments…</p>;

  return (
    <div className="space-y-3">
      {assessments.map((a) => (
        <div key={a._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
          <div>
            <p className="font-medium text-ink-900">{a.title}</p>
            <p className="text-sm text-ink-500">
              {a.questions.length} question(s) · {a.durationMinutes} min · passing score {a.passingScore}%
            </p>
          </div>
          <Button variant="accent" onClick={() => setAttemptingId(a._id)}>
            Take assessment
          </Button>
        </div>
      ))}
      {assessments.length === 0 && <p className="text-ink-500">No assessments published for this course yet.</p>}

      <Modal open={!!attemptingId} onClose={() => setAttemptingId(null)} title="Assessment">
        {attemptingId && (
          <AssessmentAttempt
            assessmentId={attemptingId}
            courseId={courseId}
            onDone={() => setAttemptingId(null)}
          />
        )}
      </Modal>
    </div>
  );
}