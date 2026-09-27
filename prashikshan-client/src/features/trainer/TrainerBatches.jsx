import { useState } from 'react';
import { useGetAllBatchesQuery, useEnrollStudentMutation } from './batchApi';

export default function TrainerBatches() {
  const { data, isLoading } = useGetAllBatchesQuery();
  const [enrollStudent] = useEnrollStudentMutation();
  const [studentIdMap, setStudentIdMap] = useState({});

  const batches = data?.batches || [];

  const handleEnroll = async (batchId) => {
    const studentId = studentIdMap[batchId];
    if (!studentId) return;
    await enrollStudent({ id: batchId, studentId }).unwrap();
    setStudentIdMap({ ...studentIdMap, [batchId]: '' });
  };

  if (isLoading) return <div className="p-6">Loading...</div>;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {batches.map((b) => (
        <div key={b._id} className="rounded-card bg-white p-4 shadow dark:bg-ink-900">
          <h3 className="font-medium">{b.batchName}</h3>
          <p className="text-sm text-ink-500">{b.course?.title}</p>
          <p className="text-sm text-ink-500">
            {b.enrolledStudents?.length || 0}/{b.maxStudents} enrolled · {b.status}
          </p>
          <div className="mt-3 flex gap-2">
            <input
              className="input flex-1"
              placeholder="Student ID"
              value={studentIdMap[b._id] || ''}
              onChange={(e) => setStudentIdMap({ ...studentIdMap, [b._id]: e.target.value })}
            />
            <button className="btn-primary" onClick={() => handleEnroll(b._id)}>Enroll</button>
          </div>
        </div>
      ))}
    </div>
  );
}