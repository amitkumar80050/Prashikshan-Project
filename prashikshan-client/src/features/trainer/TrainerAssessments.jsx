import { useState } from 'react';
import { useGetAllBatchesQuery } from './batchApi';
import { useGetBatchAssessmentsQuery, useCreateAssessmentMutation } from './assessmentApi';

export default function TrainerAssessments() {
  const { data: batchData } = useGetAllBatchesQuery();
  const batches = batchData?.batches || [];
  const [selectedBatch, setSelectedBatch] = useState('');

  const { data: assessments = [] } = useGetBatchAssessmentsQuery(selectedBatch, { skip: !selectedBatch });
  const [createAssessment] = useCreateAssessmentMutation();
  const [form, setForm] = useState({ title: '', type: 'quiz', totalMarks: 100, passingMarks: 40 });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBatch) return;
    await createAssessment({ ...form, batch: selectedBatch }).unwrap();
    setForm({ title: '', type: 'quiz', totalMarks: 100, passingMarks: 40 });
  };

  return (
    <div className="space-y-6">
      <select className="input" value={selectedBatch} onChange={(e) => setSelectedBatch(e.target.value)}>
        <option value="">Select a batch</option>
        {batches.map((b) => <option key={b._id} value={b._id}>{b.batchName}</option>)}
      </select>

      {selectedBatch && (
        <>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-card bg-white p-4 shadow dark:bg-ink-900 md:grid-cols-4">
            <input className="input" placeholder="Title" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="quiz">Quiz</option>
              <option value="test">Test</option>
              <option value="exam">Exam</option>
            </select>
            <input className="input" type="number" placeholder="Total marks" value={form.totalMarks}
              onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })} />
            <button className="btn-primary" type="submit">Create</button>
          </form>

          <div className="rounded-card bg-white shadow dark:bg-ink-900">
            {assessments.length === 0 ? (
              <div className="p-4 text-ink-500">No assessments for this batch yet.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 dark:border-ink-800">
                    <th className="p-3">Title</th><th className="p-3">Type</th><th className="p-3">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((a) => (
                    <tr key={a._id} className="border-b border-ink-50 dark:border-ink-800">
                      <td className="p-3">{a.title}</td><td className="p-3">{a.type}</td><td className="p-3">{a.totalMarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}