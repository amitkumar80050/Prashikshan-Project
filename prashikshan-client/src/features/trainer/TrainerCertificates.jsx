import { useState } from 'react';
import { useIssueCertificateMutation, useGetStudentCertificatesQuery } from './trainingCertificateApi';

export default function TrainerCertificates() {
  const [studentId, setStudentId] = useState('');
  const { data: certs = [] } = useGetStudentCertificatesQuery(studentId, { skip: !studentId });
  const [issueCertificate] = useIssueCertificateMutation();
  const [form, setForm] = useState({ student: '', course: '', batch: '', grade: '' });

  const handleIssue = async (e) => {
    e.preventDefault();
    await issueCertificate(form).unwrap();
    setForm({ student: '', course: '', batch: '', grade: '' });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleIssue} className="grid grid-cols-1 gap-3 rounded-card bg-white p-4 shadow dark:bg-ink-900 md:grid-cols-4">
        <input className="input" placeholder="Student ID" value={form.student}
          onChange={(e) => setForm({ ...form, student: e.target.value })} required />
        <input className="input" placeholder="Course ID" value={form.course}
          onChange={(e) => setForm({ ...form, course: e.target.value })} required />
        <input className="input" placeholder="Batch ID" value={form.batch}
          onChange={(e) => setForm({ ...form, batch: e.target.value })} required />
        <input className="input" placeholder="Grade" value={form.grade}
          onChange={(e) => setForm({ ...form, grade: e.target.value })} />
        <button className="btn-primary md:col-span-4" type="submit">Issue Certificate</button>
      </form>

      <div className="rounded-card bg-white p-4 shadow dark:bg-ink-900">
        <input className="input mb-3" placeholder="Look up student ID to view certificates"
          value={studentId} onChange={(e) => setStudentId(e.target.value)} />
        {certs.map((c) => (
          <div key={c._id} className="border-b border-ink-50 py-2 dark:border-ink-800">
            {c.course?.title} — {c.certificateNumber} ({c.grade})
          </div>
        ))}
      </div>
    </div>
  );
}