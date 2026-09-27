import { useState } from 'react';
import { Search, Award } from 'lucide-react';
import { useLazyVerifyCertificateQuery } from './trainerApi';
import Button from '../../components/Button';

export default function CertificatesPage() {
  const [certificateNumber, setCertificateNumber] = useState('');
  const [trigger, { data, isFetching, isError }] = useLazyVerifyCertificateQuery();

  const handleSearch = (e) => {
    e.preventDefault();
    if (certificateNumber.trim()) trigger(certificateNumber.trim());
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Certificate Verification</h1>

      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <input
          value={certificateNumber}
          onChange={(e) => setCertificateNumber(e.target.value)}
          placeholder="Enter certificate number (e.g. PRASH-LMS-2026-AB12CD34)"
          className="w-full max-w-md rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <Button type="submit" variant="accent">
          <Search size={16} /> Verify
        </Button>
      </form>

      {isFetching && <p className="text-ink-500">Checking…</p>}

      {data?.data && (
        <div className="flex items-start gap-4 rounded-card border border-teal-100 bg-teal-100/40 p-5">
          <Award size={32} className="text-teal-600" />
          <div>
            <p className="font-medium text-ink-900">{data.data.courseId?.title}</p>
            <p className="text-sm text-ink-500">
              Issued to {data.data.studentId?.rollNumber || 'student'} on{' '}
              {new Date(data.data.issuedAt).toLocaleDateString()}
            </p>
            <p className="mt-1 text-xs text-ink-300">{data.data.certificateNumber}</p>
          </div>
        </div>
      )}

      {(isError || (data && !data.data)) && !isFetching && (
        <p className="text-red-600">No certificate found with that number.</p>
      )}
    </div>
  );
}