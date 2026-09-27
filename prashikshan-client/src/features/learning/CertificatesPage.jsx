import { Award, Download } from 'lucide-react';
import { useGetMyCertificatesQuery } from './learningApi';

export default function CertificatesPage() {
  const { data: certificates = [], isLoading } = useGetMyCertificatesQuery();

  if (isLoading) return <p className="text-ink-500">Loading your certificates…</p>;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">My Certificates</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {certificates.map((cert) => (
          <div key={cert._id} className="flex items-start gap-4 rounded-card border border-ink-100 bg-paper p-5 shadow-card">
            <div className="rounded-card bg-amber-100 p-3">
              <Award size={24} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-ink-900">{cert.courseId?.title}</p>
              <p className="text-sm text-ink-500">Issued {new Date(cert.issuedAt).toLocaleDateString()}</p>
              <p className="mt-1 text-xs text-ink-300">{cert.certificateNumber}</p>
            </div>
            {cert.pdfUrl && (
              <a href={cert.pdfUrl} target="_blank" rel="noreferrer" className="text-ink-500 hover:text-ink-900">
                <Download size={18} />
              </a>
            )}
          </div>
        ))}
        {certificates.length === 0 && (
          <p className="text-ink-500">No certificates yet — complete a course to earn your first one.</p>
        )}
      </div>
    </div>
  );
}