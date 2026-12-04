import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';

export default function AssignmentList({ assignments, onReview }) {
  if (assignments.length === 0) return <p className="text-ink-500">No assignments yet for this course.</p>;

  return (
    <div className="space-y-3">
      {assignments.map((assignment) => (
        <article key={assignment._id} className="flex flex-col justify-between gap-3 rounded-card border border-ink-100 bg-paper p-4 shadow-card sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-ink-900">{assignment.title}</p>
              <StatusBadge status={assignment.status} />
            </div>
            <p className="text-sm text-ink-500">
              Due {new Date(assignment.dueDate).toLocaleDateString()} · {assignment.maxMarks} marks
            </p>
          </div>
          <Button variant="outline" onClick={() => onReview(assignment._id)}>Review submissions</Button>
        </article>
      ))}
    </div>
  );
}
