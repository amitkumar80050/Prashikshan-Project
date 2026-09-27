import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLazyVerifyCertificateQuery } from './certificateApi';

export default function VerifyCertificatePage() {
  const { certificateNumber: paramCertNumber } = useParams();
  const [certNumber, setCertNumber] = useState(paramCertNumber || '');
  const [trigger, { data, isFetching }] = useLazyVerifyCertificateQuery();

  const handleVerify = (e) => {
    e.preventDefault();
    trigger(certNumber);
  };

  return (
    <div className="mx-auto max-w-md p-6">
      <form onSubmit={handleVerify} className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="Certificate number"
          value={certNumber}
          onChange={(e) => setCertNumber(e.target.value)}
        />
        <button className="btn-primary" type="submit">Verify</button>
      </form>

      {isFetching && <p className="mt-4">Checking...</p>}

      {data && (
        <div className={`mt-6 rounded-card p-4 ${data.isValid ? 'bg-green-50' : 'bg-red-50'}`}>
          <p className="font-semibold">{data.isValid ? '✅ Valid Certificate' : '❌ Invalid or Revoked'}</p>
          {data.isValid && (
            <div className="mt-2 text-sm">
              <p><strong>{data.title}</strong></p>
              <p>Issued to: {data.studentName}</p>
              <p>Issuer: {data.issuer}</p>
              <p>Date: {new Date(data.issuedAt).toDateString()}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}