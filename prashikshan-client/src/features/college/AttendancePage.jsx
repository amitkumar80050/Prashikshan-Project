import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { useListStudentsQuery } from '../student/studentApi';
import { useMarkAttendanceMutation, useGetAttendanceSummaryQuery } from './collegeApi';
import Button from '../../components/Button';
import { SkeletonTable } from '../../components/ui/Skeleton';

const STATUSES = ['present', 'absent', 'late', 'excused'];

export default function AttendancePage() {
  const { user } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const { data: studentsData, isLoading } = useListStudentsQuery({ college: user?.college, limit: 100 }, { skip: !user?.college });
  const [markAttendance, { isLoading: saving }] = useMarkAttendanceMutation();
  const [statuses, setStatuses] = useState({});
  const [saved, setSaved] = useState(false);

  const students = studentsData?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const entries = students
      .filter((s) => statuses[s._id])
      .map((s) => ({ studentId: s._id, date, status: statuses[s._id] }));
    if (entries.length === 0) return;
    await markAttendance({ id: user.college, entries }).unwrap();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (isLoading) return <SkeletonTable rows={6} cols={5} />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Mark Attendance</h1>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-4 overflow-x-auto rounded-card border border-ink-100 dark:border-ink-800">
          <table className="w-full text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase text-ink-400 dark:border-ink-800 dark:bg-ink-800">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id} className="border-b border-ink-50 last:border-0 dark:border-ink-800">
                  <td className="px-4 py-3">{s.user?.firstName} {s.user?.lastName}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {STATUSES.map((st) => (
                        <button
                          type="button"
                          key={st}
                          onClick={() => setStatuses((prev) => ({ ...prev, [s._id]: st }))}
                          className={`rounded-full px-2.5 py-1 text-xs capitalize ${
                            statuses[s._id] === st
                              ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                              : 'bg-ink-100 text-ink-500 dark:bg-ink-800'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {saved && <p className="mb-3 text-sm text-green-600">Attendance saved.</p>}
        <Button type="submit" variant="accent" disabled={saving}>
          {saving ? 'Saving…' : 'Save attendance'}
        </Button>
      </form>
    </div>
  );
}