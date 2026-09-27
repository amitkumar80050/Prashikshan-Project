import { useState } from 'react';
import { useGetAssessmentForAttemptQuery, useSubmitAssessmentMutation } from './learningApi';
import Button from '../../components/Button';

export default function AssessmentAttempt({ assessmentId, courseId, onDone }) {
  const { data: assessment, isLoading } = useGetAssessmentForAttemptQuery(assessmentId);
  const [submitAssessment, { isLoading: isSubmitting }] = useSubmitAssessmentMutation();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  if (isLoading) return <p className="text-ink-500">Loading…</p>;
  if (!assessment) return null;

  const selectOption = (questionId, optionIndex) => setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));

  const handleSubmit = async () => {
    const answerPayload = Object.entries(answers).map(([questionId, selectedOptionIndex]) => ({
      questionId,
      selectedOptionIndex,
    }));
    const submission = await submitAssessment({ assessmentId, answers: answerPayload, courseId }).unwrap();
    setResult(submission);
  };

  if (result) {
    return (
      <div className="text-center">
        <p className={`mb-2 font-display text-3xl font-semibold ${result.passed ? 'text-teal-600' : 'text-red-600'}`}>
          {result.score}%
        </p>
        <p className="mb-4 text-ink-700">{result.passed ? 'You passed! 🎉' : 'Not quite — you can try again.'}</p>
        <Button variant="accent" onClick={onDone}>
          Close
        </Button>
      </div>
    );
  }

  return (
    <div className="max-h-[60vh] space-y-5 overflow-y-auto pr-1">
      {assessment.questions.map((q, i) => (
        <div key={q._id}>
          <p className="mb-2 text-sm font-medium text-ink-900">
            {i + 1}. {q.text}
          </p>
          <div className="space-y-1">
            {q.options.map((opt, optIndex) => (
              <label key={optIndex} className="flex items-center gap-2 text-sm text-ink-700">
                <input
                  type="radio"
                  name={q._id}
                  checked={answers[q._id] === optIndex}
                  onChange={() => selectOption(q._id, optIndex)}
                />
                {opt}
              </label>
            ))}
          </div>
        </div>
      ))}
      <Button
        variant="accent"
        className="w-full"
        disabled={Object.keys(answers).length < assessment.questions.length || isSubmitting}
        onClick={handleSubmit}
      >
        {isSubmitting ? 'Submitting…' : 'Submit assessment'}
      </Button>
    </div>
  );
}