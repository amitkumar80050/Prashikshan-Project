export default function AttendanceGrid({ students, records, onStatusChange, onRemoveStudent }) {
  return (
    <div className="space-y-2">
      {students.map((student) => (
        <div key={student._id} className="flex flex-col gap-2 border-b border-ink-100 py-3 text-sm dark:border-ink-800 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-medium text-ink-900 dark:text-white">
            {[student.user?.firstName, student.user?.lastName].filter(Boolean).join(' ') || student.enrollmentNumber || student._id}
            {student.enrollmentNumber && <span className="ml-2 text-ink-500">· {student.enrollmentNumber}</span>}
          </span>
          <div className="flex flex-wrap gap-2">
            {['present', 'absent', 'late', 'excused'].map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={(records[student._id] || 'present') === status}
                onClick={() => onStatusChange(student._id, status)}
                className={`rounded-full px-2.5 py-1 text-xs capitalize ${
                  (records[student._id] || 'present') === status
                    ? 'bg-ink-900 text-paper dark:bg-white dark:text-ink-900'
                    : 'bg-ink-50 text-ink-500 dark:bg-ink-800'
                }`}
              >
                {status}
              </button>
            ))}
            {onRemoveStudent && (
              <button
                type="button"
                className="rounded-full p-1 text-ink-400 hover:bg-red-50 hover:text-red-600"
                aria-label={`Remove ${student.user?.firstName || student.enrollmentNumber || 'student'} from batch`}
                onClick={() => onRemoveStudent(student._id)}
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
