import { useState } from 'react';
import { useGetBatchesQuery } from './trainerApi';
import BatchDetail from './BatchDetail';

export default function TrainerAttendance() {
  const { data, isLoading, isError, error } = useGetBatchesQuery({ page: 1, limit: 100 });
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const batches = data?.items || [];

  if (isLoading) return <p className="text-ink-500">Loading your batches…</p>;
  if (isError) {
    return <p role="alert" className="rounded-card bg-red-50 p-4 text-sm text-red-700">{error?.data?.message || 'Could not load batches.'}</p>;
  }

  if (selectedBatchId) {
    return <BatchDetail batchId={selectedBatchId} onBack={() => setSelectedBatchId('')} />;
  }

  return (
    <section>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Attendance</h1>
        <p className="mt-1 text-sm text-ink-500">Choose a batch to record or review its daily attendance.</p>
      </div>
      {batches.length === 0 ? (
        <p className="rounded-card border border-ink-100 p-5 text-sm text-ink-500 dark:border-ink-800">Create a batch before taking attendance.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => (
            <button
              key={batch._id}
              type="button"
              onClick={() => setSelectedBatchId(batch._id)}
              className="rounded-card border border-ink-100 bg-white p-4 text-left transition hover:border-accent-300 hover:shadow-card dark:border-ink-800 dark:bg-ink-900"
            >
              <span className="font-medium text-ink-900 dark:text-white">{batch.name}</span>
              <span className="mt-1 block text-sm capitalize text-ink-500">{batch.status} · {batch.studentIds?.length || 0} students</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
