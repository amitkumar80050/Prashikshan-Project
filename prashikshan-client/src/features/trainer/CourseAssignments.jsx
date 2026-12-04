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
import AssignmentList from './AssignmentList';

export default function CourseAssignments({ courseId }) {
  const { data: assignments = [], isLoading, isError, error } = useGetAssignmentsForCourseQuery(courseId);
  const [createAssignment, { isLoading: isCreating }] = useCreateAssignmentMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxMarks, setMaxMarks] = useState(100);
  const [formError, setFormError] = useState('');
  const [viewingSubmissionsFor, setViewingSubmissionsFor] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await createAssignment({
        courseId,
        title: title.trim(),
        description: description.trim(),
        dueDate,
        maxMarks: Number(maxMarks),
        status: 'published',
      }).unwrap();
      setOpen(false);
      setTitle('');
      setDescription('');
      setDueDate('');
    } catch (requestError) {
      setFormError(requestError?.data?.message || 'Assignment could not be created.');
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="accent" onClick={() => setOpen(true)}>
          <Plus size={16} /> New assignment
        </Button>
      </div>

      {isError && <p role="alert" className="mb-3 text-sm text-red-600">{error?.data?.message || 'Could not load assignments.'}</p>}
      {isLoading ? (
        <p className="text-ink-500">Loading assignments…</p>
      ) : (
        <AssignmentList assignments={assignments} onReview={setViewingSubmissionsFor} />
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
            min="1"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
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
  const [gradeError, setGradeError] = useState('');

  const handleGrade = async (submissionId) => {
    setGradeError('');
    try {
      await gradeSubmission({ submissionId, marksAwarded: Number(marks), feedback }).unwrap();
      setGradingId(null);
      setMarks('');
      setFeedback('');
    } catch (requestError) {
      setGradeError(requestError?.data?.message || 'Grade could not be saved.');
    }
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
          {s.fileUrl && <a href={s.fileUrl} target="_blank" rel="noreferrer" className="text-ink-500 underline">View file</a>}
          <p className="text-xs text-ink-500">
            {[s.studentId?.user?.firstName, s.studentId?.user?.lastName].filter(Boolean).join(' ') || s.studentId?.enrollmentNumber || 'Student'}
          </p>

          {s.status !== 'graded' &&
            (gradingId === s._id ? (
              <div className="mt-2 space-y-2">
                <input
                  type="number"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  placeholder="Marks"
                  min="0"
                  max={s.assignmentId?.maxMarks}
                  required
                  className="w-full rounded-card border border-ink-100 px-2 py-1 text-sm outline-none"
                />
                <input
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Feedback"
                  className="w-full rounded-card border border-ink-100 px-2 py-1 text-sm outline-none"
                />
                {gradeError && <p role="alert" className="text-sm text-red-600">{gradeError}</p>}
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