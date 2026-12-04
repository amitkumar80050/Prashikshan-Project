

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useGetAssessmentsForCourseQuery, useCreateAssessmentMutation, useGetAssessmentSubmissionsQuery } from './trainerApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import AssessmentCard from './AssessmentCard';

function emptyQuestion() {
  return { text: '', options: ['', ''], correctOptionIndex: 0, marks: 1 };
}

export default function CourseAssessments({ courseId }) {
  const { data: assessments = [], isLoading, isError, error } = useGetAssessmentsForCourseQuery(courseId);
  const [createAssessment, { isLoading: isCreating }] = useCreateAssessmentMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [passingScore, setPassingScore] = useState(40);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [viewingSubmissionsFor, setViewingSubmissionsFor] = useState(null);
  const [formError, setFormError] = useState('');

  const updateQuestion = (index, field, value) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, [field]: value } : q)));
  };
  const updateOption = (qIndex, oIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIndex ? { ...q, options: q.options.map((o, j) => (j === oIndex ? value : o)) } : q))
    );
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await createAssessment({
        courseId,
        title,
        passingScore: Number(passingScore),
        durationMinutes: Number(durationMinutes),
        maxAttempts: Number(maxAttempts),
        questions: questions.map((question) => ({
          ...question,
          options: question.options.map((option) => option.trim()),
          text: question.text.trim(),
          marks: Number(question.marks) || 1,
        })),
        status: 'published',
      }).unwrap();
      setOpen(false);
      setTitle('');
      setQuestions([emptyQuestion()]);
    } catch (requestError) {
      setFormError(requestError?.data?.message || 'Assessment could not be created.');
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New assessment
        </Button>
      </div>

      {isError && <p role="alert" className="mb-3 text-sm text-red-600">{error?.data?.message || 'Could not load assessments.'}</p>}
      {isLoading ? (
        <p className="text-ink-500">Loading assessments…</p>
      ) : (
        <div className="space-y-3">
          {assessments.map((assessment) => (
            <AssessmentCard key={assessment._id} assessment={assessment} onViewSubmissions={setViewingSubmissionsFor} />
          ))}
          {assessments.length === 0 && <p className="text-ink-500">No assessments yet for this course.</p>}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create assessment">
        <form onSubmit={handleCreate} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assessment title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-ink-600">
              Duration (minutes)
              <input type="number" min="1" max="720" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)}
                className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500" />
            </label>
            <label className="text-sm text-ink-600">
              Maximum attempts
              <input type="number" min="1" max="20" value={maxAttempts} onChange={(e) => setMaxAttempts(e.target.value)}
                className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500" />
            </label>
          </div>
          <input
            type="number"
            value={passingScore}
            onChange={(e) => setPassingScore(e.target.value)}
            placeholder="Passing score (%)"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />

          {questions.map((q, qIndex) => (
            <div key={qIndex} className="space-y-2 rounded-card border border-ink-100 p-3">
              <input
                value={q.text}
                onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                placeholder={`Question ${qIndex + 1}`}
                required
                className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
              />
              {q.options.map((opt, oIndex) => (
                <div key={oIndex} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${qIndex}`}
                    checked={q.correctOptionIndex === oIndex}
                    onChange={() => updateQuestion(qIndex, 'correctOptionIndex', oIndex)}
                  />
                  <input
                    value={opt}
                    onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                    placeholder={`Option ${oIndex + 1}`}
                    required
                    className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => updateQuestion(qIndex, 'options', [...q.options, ''])}
                className="text-xs text-ink-500 hover:underline"
              >
                + Add option
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}
            className="text-sm text-ink-700 hover:underline"
          >
            + Add question
          </button>

          {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Creating…' : 'Create assessment'}
          </Button>
        </form>
      </Modal>

      <Modal open={!!viewingSubmissionsFor} onClose={() => setViewingSubmissionsFor(null)} title="Submissions">
        {viewingSubmissionsFor && <AssessmentSubmissionsList assessmentId={viewingSubmissionsFor} />}
      </Modal>
    </div>
  );
}

function AssessmentSubmissionsList({ assessmentId }) {
  const { data: submissions = [], isLoading } = useGetAssessmentSubmissionsQuery(assessmentId);

  if (isLoading) return <p className="text-ink-500">Loading…</p>;
  if (submissions.length === 0) return <p className="text-ink-500">No submissions yet.</p>;

  return (
    <div className="max-h-96 space-y-2 overflow-y-auto">
      {submissions.map((s) => (
        <div key={s._id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 text-sm">
          <span>
            {[s.studentId?.user?.firstName, s.studentId?.user?.lastName].filter(Boolean).join(' ') || s.studentId?.enrollmentNumber || 'Student'}
          </span>
          <span className={s.passed ? 'text-teal-600' : 'text-red-600'}>
            {s.score}% {s.passed ? '(Passed)' : '(Failed)'}
          </span>
        </div>
      ))}
    </div>
  );
}