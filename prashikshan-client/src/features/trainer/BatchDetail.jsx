import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useGetBatchQuery, useMarkAttendanceMutation, useGetAttendanceHistoryQuery } from './trainerApi';
import Button from '../../components/Button';

export default function BatchDetail({ batchId, onBack }) {
  const { data: batch, isLoading } = useGetBatchQuery(batchId);
  const { data: attendanceHistory = [] } = useGetAttendanceHistoryQuery(batchId);
  const [markAttendance, { isLoading: isMarking }] = useMarkAttendanceMutation();

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState({});

  if (isLoading) return <p className="text-ink-500">Loading batch…</p>;
  if (!batch) return null;

  const setStatus = (studentId, status) => setRecords((prev) => ({ ...prev, [studentId]: status }));

  const handleSubmitAttendance = async () => {
    const payload = {
      batchId,
      date,
      records: batch.studentIds.map((s) => ({ studentId: s._id, status: records[s._id] || 'present' })),
    };
    await markAttendance(payload).unwrap();
  };

  return (
    <div>
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900">
        <ArrowLeft size={16} /> Back to batches
      </button>

      <h1 className="mb-1 font-display text-2xl font-semibold text-ink-900">{batch.name}</h1>
      <p className="mb-6 text-sm text-ink-500">{batch.studentIds.length} student(s)</p>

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

        <div className="space-y-2">
          {batch.studentIds.map((student) => (
            <div key={student._id} className="flex items-center justify-between border-b border-ink-100 py-2 text-sm">
              <span>{student.rollNumber}</span>
              <div className="flex gap-2">
                {['present', 'absent', 'late', 'excused'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatus(student._id, status)}
                    className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${
                      (records[student._id] || 'present') === status
                        ? 'bg-ink-900 text-paper'
                        : 'bg-ink-50 text-ink-500'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Button variant="accent" className="mt-4" disabled={isMarking} onClick={handleSubmitAttendance}>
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