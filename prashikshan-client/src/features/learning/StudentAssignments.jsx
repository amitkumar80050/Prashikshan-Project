import { useState } from 'react';
import { useGetAssignmentsForCourseQuery } from './learningApi';
import StatusBadge from '../../components/StatusBadge';
import AssignmentSubmitPanel from './AssignmentSubmitPanel';

export default function StudentAssignments({ courseId }) {
  const { data: assignments = [], isLoading } = useGetAssignmentsForCourseQuery(courseId);
  const [expandedId, setExpandedId] = useState(null);

  if (isLoading) return <p className="text-ink-500">Loading assignments…</p>;

  return (
    <div className="space-y-3">
      {assignments.map((a) => (
        <div key={a._id} className="rounded-card border border-ink-100 bg-paper shadow-card">
          <button
            type="button"
            onClick={() => setExpandedId(expandedId === a._id ? null : a._id)}
            className="flex w-full items-center justify-between p-4 text-left"
          >
            <div>
              <p className="font-medium text-ink-900">{a.title}</p>
              <p className="text-sm text-ink-500">Due {new Date(a.dueDate).toLocaleDateString()} · {a.maxMarks} marks</p>
            </div>
          </button>
          {expandedId === a._id && (
            <div className="border-t border-ink-100 p-4">
              <AssignmentSubmitPanel assignment={a} courseId={courseId} />
            </div>
          )}
        </div>
      ))}
      {assignments.length === 0 && <p className="text-ink-500">No assignments for this course yet.</p>}
    </div>
  );
}