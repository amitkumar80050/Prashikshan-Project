

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useGetAssessmentsForCourseQuery, useCreateAssessmentMutation, useGetAssessmentSubmissionsQuery } from './trainerApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

function emptyQuestion() {
  return { text: '', options: ['', ''], correctOptionIndex: 0, marks: 1 };
}

export default function CourseAssessments({ courseId }) {
  const { data: assessments = [], isLoading } = useGetAssessmentsForCourseQuery(courseId);
  const [createAssessment, { isLoading: isCreating }] = useCreateAssessmentMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [passingScore, setPassingScore] = useState(40);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [viewingSubmissionsFor, setViewingSubmissionsFor] = useState(null);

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
    await createAssessment({ courseId, title, passingScore: Number(passingScore), questions }).unwrap();
    setOpen(false);
    setTitle('');
    setQuestions([emptyQuestion()]);
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New assessment
        </Button>
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading assessments…</p>
      ) : (
        <div className="space-y-3">
          {assessments.map((a) => (
            <div key={a._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
              <div>
                <p className="font-medium text-ink-900">{a.title}</p>
                <p className="text-sm text-ink-500">
                  {a.questions.length} question(s) · passing score {a.passingScore}%
                </p>
              </div>
              <Button variant="outline" onClick={() => setViewingSubmissionsFor(a._id)}>
                View submissions
              </Button>
            </div>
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
          <span>{s.studentId?.rollNumber || s.studentId}</span>
          <span className={s.passed ? 'text-teal-600' : 'text-red-600'}>
            {s.score}% {s.passed ? '(Passed)' : '(Failed)'}
          </span>
        </div>
      ))}
    </div>
  );
}