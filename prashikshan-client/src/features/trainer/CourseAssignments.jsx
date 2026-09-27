import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  useGetAssignmentsForCourseQuery,
  useCreateAssignmentMutation,
  useGetAssignmentSubmissionsQuery,
  useGradeSubmissionMutation,
} from './trainerApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';

export default function CourseAssignments({ courseId }) {
  const { data: assignments = [], isLoading } = useGetAssignmentsForCourseQuery(courseId);
  const [createAssignment, { isLoading: isCreating }] = useCreateAssignmentMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxMarks, setMaxMarks] = useState(100);
  const [viewingSubmissionsFor, setViewingSubmissionsFor] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createAssignment({
      courseId,
      title,
      description,
      dueDate,
      maxMarks: Number(maxMarks),
      status: 'published',
    }).unwrap();
    setOpen(false);
    setTitle('');
    setDescription('');
    setDueDate('');
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New assignment
        </Button>
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading assignments…</p>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <div key={a._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
              <div>
                <p className="font-medium text-ink-900">{a.title}</p>
                <p className="text-sm text-ink-500">
                  Due {new Date(a.dueDate).toLocaleDateString()} · {a.maxMarks} marks
                </p>
              </div>
              <Button variant="outline" onClick={() => setViewingSubmissionsFor(a._id)}>
                Grade submissions
              </Button>
            </div>
          ))}
          {assignments.length === 0 && <p className="text-ink-500">No assignments yet for this course.</p>}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create assignment">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assignment title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            type="number"
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
            placeholder="Max marks"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Creating…' : 'Create assignment'}
          </Button>
        </form>
      </Modal>

      <Modal open={!!viewingSubmissionsFor} onClose={() => setViewingSubmissionsFor(null)} title="Submissions">
        {viewingSubmissionsFor && <AssignmentSubmissionsList assignmentId={viewingSubmissionsFor} />}
      </Modal>
    </div>
  );
}

function AssignmentSubmissionsList({ assignmentId }) {
  const { data: submissions = [], isLoading } = useGetAssignmentSubmissionsQuery(assignmentId);
  const [gradeSubmission, { isLoading: isGrading }] = useGradeSubmissionMutation();
  const [gradingId, setGradingId] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleGrade = async (submissionId) => {
    await gradeSubmission({ submissionId, marksAwarded: Number(marks), feedback }).unwrap();
    setGradingId(null);
    setMarks('');
    setFeedback('');
  };

  if (isLoading) return <p className="text-ink-500">Loading…</p>;
  if (submissions.length === 0) return <p className="text-ink-500">No submissions yet.</p>;

  return (
    <div className="max-h-96 space-y-3 overflow-y-auto">
      {submissions.map((s) => (
        <div key={s._id} className="rounded-card border border-ink-100 p-3 text-sm">
          <div className="flex items-center justify-between">
            <span>{s.studentId?.rollNumber || s.studentId}</span>
            <StatusBadge status={s.status} />
          </div>
          <a href={s.fileUrl} target="_blank" rel="noreferrer" className="text-ink-500 underline">
            View file
          </a>

          {s.status !== 'graded' &&
            (gradingId === s._id ? (
              <div className="mt-2 space-y-2">
                <input
                  type="number"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  placeholder="Marks"
                  className="w-full rounded-card border border-ink-100 px-2 py-1 text-sm outline-none"
                />
                <input
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Feedback"
                  className="w-full rounded-card border border-ink-100 px-2 py-1 text-sm outline-none"
                />
                <Button variant="accent" disabled={!marks || isGrading} onClick={() => handleGrade(s._id)}>
                  Submit grade
                </Button>
              </div>
            ) : (
              <button type="button" onClick={() => setGradingId(s._id)} className="mt-2 text-xs text-ink-700 hover:underline">
                Grade this submission
              </button>
            ))}
          {s.status === 'graded' && (
            <p className="mt-2 text-teal-600">
              Graded: {s.marksAwarded} marks {s.feedback ? `— ${s.feedback}` : ''}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}