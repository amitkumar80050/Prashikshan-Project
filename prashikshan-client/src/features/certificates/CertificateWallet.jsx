import { useGetMyWalletQuery } from './certificateApi';

export default function CertificateWallet() {
  const { data: certs = [], isLoading } = useGetMyWalletQuery();

  if (isLoading) return <div className="p-6">Loading...</div>;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {certs.length === 0 ? (
        <p className="text-ink-500">No certificates yet.</p>
      ) : (
        certs.map((c) => (
          <div key={c._id} className="rounded-card bg-white p-4 shadow dark:bg-ink-900">
            <h3 className="font-medium">{c.title}</h3>
            <p className="text-sm text-ink-500">{c.issuer}</p>
            <p className="text-xs text-ink-400">{c.certificateNumber}</p>
            <div className="mt-3 flex gap-3">
              
                href={`/api/v1/certificates/${c._id}/download`}
                target="_blank" rel="noreferrer"
                className="text-sm text-blue-600 hover:underline"
              >
                Download PDF
              </a>
              {c.qrCodeDataUrl && (
                <img src={c.qrCodeDataUrl} alt="QR" className="h-12 w-12" />
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}