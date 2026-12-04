import { useEffect, useState } from 'react';
import { ArrowLeft, UserPlus } from 'lucide-react';
import {
  useGetBatchQuery,
  useGetAvailableBatchStudentsQuery,
  useMarkAttendanceMutation,
  useGetAttendanceHistoryQuery,
  useAddStudentsToBatchMutation,
  useRemoveStudentFromBatchMutation,
} from './trainerApi';
import Button from '../../components/Button';
import AttendanceGrid from './AttendanceGrid';

const EMPTY_ATTENDANCE_HISTORY = [];

export default function BatchDetail({ batchId, onBack }) {
  const { data: batch, isLoading, isError, error } = useGetBatchQuery(batchId);
  const { data: attendanceHistory = EMPTY_ATTENDANCE_HISTORY } = useGetAttendanceHistoryQuery(batchId);
  const [studentSearch, setStudentSearch] = useState('');
  const normalizedStudentSearch = studentSearch.trim();
  const {
    data: availableStudents = [],
    isFetching: isSearchingStudents,
    isError: isStudentSearchError,
  } = useGetAvailableBatchStudentsQuery(
    { batchId, search: normalizedStudentSearch },
    { skip: normalizedStudentSearch.length < 2 }
  );
  const [markAttendance, { isLoading: isMarking }] = useMarkAttendanceMutation();
  const [addStudents, { isLoading: isAdding }] = useAddStudentsToBatchMutation();
  const [removeStudent] = useRemoveStudentFromBatchMutation();

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    const sheet = attendanceHistory.find((entry) => new Date(entry.date).toISOString().slice(0, 10) === date);
    const nextRecords = Object.fromEntries((sheet?.records || []).map((record) => [record.studentId, record.status]));
    setRecords((currentRecords) => {
      const currentKeys = Object.keys(currentRecords);
      const nextKeys = Object.keys(nextRecords);
      const unchanged = currentKeys.length === nextKeys.length
        && nextKeys.every((key) => currentRecords[key] === nextRecords[key]);
      return unchanged ? currentRecords : nextRecords;
    });
  }, [attendanceHistory, date]);

  if (isLoading) return <p className="text-ink-500">Loading batch…</p>;
  if (isError || !batch) return <p role="alert" className="text-sm text-red-600">{error?.data?.message || 'Could not load this batch.'}</p>;

  const setStatus = (studentId, status) => setRecords((prev) => ({ ...prev, [studentId]: status }));

  const handleSubmitAttendance = async () => {
    setErrorMessage('');
    setSavedMessage('');
    try {
      const payload = {
        batchId,
        date,
        records: batch.studentIds.map((student) => ({ studentId: student._id, status: records[student._id] || 'present' })),
      };
      await markAttendance(payload).unwrap();
      setSavedMessage('Attendance saved for this date.');
    } catch (requestError) {
      setErrorMessage(requestError?.data?.message || 'Attendance could not be saved.');
    }
  };

  const handleAddStudent = async (student) => {
    setErrorMessage('');
    setSavedMessage('');
    try {
      await addStudents({ batchId, studentIds: [student._id] }).unwrap();
      setStudentSearch('');
      setSavedMessage(`${[student.user?.firstName, student.user?.lastName].filter(Boolean).join(' ') || student.enrollmentNumber || 'Student'} enrolled in the batch.`);
    } catch (requestError) {
      const validationMessage = requestError?.data?.errors?.map((item) => item.message).filter(Boolean).join(' ');
      setErrorMessage(validationMessage || requestError?.data?.message || 'Student could not be enrolled.');
    }
  };

  const handleRemoveStudent = async (studentIdToRemove) => {
    setErrorMessage('');
    try {
      await removeStudent({ batchId, studentId: studentIdToRemove }).unwrap();
    } catch (requestError) {
      setErrorMessage(requestError?.data?.message || 'Student could not be removed.');
    }
  };

  return (
    <div>
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900">
        <ArrowLeft size={16} /> Back to batches
      </button>

      <h1 className="mb-1 font-display text-2xl font-semibold text-ink-900 dark:text-white">{batch.name}</h1>
      <p className="mb-6 text-sm text-ink-500">{batch.courseId?.title || 'Course batch'} · {batch.studentIds.length} student(s)</p>

      <section className="mb-5 rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
        <label htmlFor="batch-student-search" className="mb-2 block text-sm font-medium text-ink-700 dark:text-ink-200">Enroll a student</label>
        <input
          id="batch-student-search"
          className="input w-full"
          placeholder="Search by name, email, or enrollment number"
          value={studentSearch}
          onChange={(event) => {
            setStudentSearch(event.target.value);
            setErrorMessage('');
            setSavedMessage('');
          }}
        />
        {normalizedStudentSearch.length < 2 && (
          <p className="mt-2 text-xs text-ink-500">Enter at least 2 characters to find students.</p>
        )}
        {isSearchingStudents && <p className="mt-2 text-sm text-ink-500">Searching students…</p>}
        {isStudentSearchError && <p role="alert" className="mt-2 text-sm text-red-600">Students could not be searched. Try again.</p>}
        {normalizedStudentSearch.length >= 2 && !isSearchingStudents && !isStudentSearchError && availableStudents.length === 0 && (
          <p className="mt-2 text-sm text-ink-500">No eligible students found.</p>
        )}
        {availableStudents.length > 0 && (
          <ul className="mt-3 divide-y divide-ink-100 dark:divide-ink-800">
            {availableStudents.map((student) => (
              <li key={student._id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0 text-sm">
                  <p className="truncate font-medium text-ink-900 dark:text-white">
                    {[student.user?.firstName, student.user?.lastName].filter(Boolean).join(' ') || 'Student'}
                  </p>
                  <p className="truncate text-xs text-ink-500">
                    {[student.enrollmentNumber, student.user?.email].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <Button type="button" variant="outline" disabled={isAdding} onClick={() => handleAddStudent(student)}>
                  <UserPlus size={16} />{isAdding ? 'Enrolling…' : 'Enroll'}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="rounded-card border border-ink-100 bg-paper p-5 shadow-card">
        <div className="mb-4 flex items-center gap-3">
          <label htmlFor="attendance-date" className="text-sm font-medium text-ink-700">
            Date
          </label>
          <input
            id="attendance-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-card border border-ink-100 px-3 py-1.5 text-sm outline-none focus:border-ink-500"
          />
        </div>

        {batch.studentIds.length === 0 ? (
          <p className="py-4 text-sm text-ink-500">Enroll students before recording attendance.</p>
        ) : (
        <AttendanceGrid
          students={batch.studentIds}
          records={records}
          onStatusChange={setStatus}
          onRemoveStudent={handleRemoveStudent}
        />
        )}

        {errorMessage && <p role="alert" className="mt-3 text-sm text-red-600">{errorMessage}</p>}
        {savedMessage && <p role="status" className="mt-3 text-sm text-teal-700">{savedMessage}</p>}
        <Button variant="accent" className="mt-4" disabled={isMarking || batch.studentIds.length === 0} onClick={handleSubmitAttendance}>
          {isMarking ? 'Saving…' : 'Save attendance'}
        </Button>
      </div>

      {attendanceHistory.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 font-display text-lg font-semibold text-ink-900">Attendance history</h2>
          <div className="space-y-2">
            {attendanceHistory.map((sheet) => (
              <div key={sheet._id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 text-sm">
                <span>{new Date(sheet.date).toLocaleDateString()}</span>
                <span className="text-ink-500">
                  {sheet.records.filter((r) => r.status === 'present').length}/{sheet.records.length} present
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}