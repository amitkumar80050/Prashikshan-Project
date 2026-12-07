import { useState } from 'react';
import { Award, Download, Search } from 'lucide-react';
import { useGetCourseCertificatesQuery, useGetMyCoursesQuery, useLazyVerifyCertificateQuery } from './trainerApi';
import Button from '../../components/Button';
import { apiUrl } from '../../config/apiConfig';

export default function CertificatesPage() {
  const [certificateNumber, setCertificateNumber] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const { data: coursesData } = useGetMyCoursesQuery({ page: 1, limit: 100 });
  const { data: certificates = [], isLoading: isLoadingCertificates } = useGetCourseCertificatesQuery(selectedCourseId, { skip: !selectedCourseId });
  const [trigger, { data: verified, isFetching, isError }] = useLazyVerifyCertificateQuery();
  const courses = coursesData?.items || [];

  const handleSearch = (e) => {
    e.preventDefault();
    if (certificateNumber.trim()) trigger(certificateNumber.trim());
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Certificates</h1>
        <p className="mt-1 text-sm text-ink-500">Review certificates issued automatically after course completion and verify certificate numbers.</p>
      </header>

      <section className="mb-8 rounded-card border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-3 font-semibold text-ink-900 dark:text-white">Course certificates</h2>
        <label className="mb-4 block max-w-xl">
          <span className="mb-1 block text-sm font-medium text-ink-700 dark:text-ink-300">Course</span>
          <select className="input w-full" value={selectedCourseId} onChange={(event) => setSelectedCourseId(event.target.value)}>
            <option value="">Select a course</option>
            {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
          </select>
        </label>
        {selectedCourseId && isLoadingCertificates && <p className="text-sm text-ink-500">Loading certificates…</p>}
        {selectedCourseId && !isLoadingCertificates && certificates.length === 0 && <p className="text-sm text-ink-500">No certificates have been issued for this course yet.</p>}
        <div className="space-y-2">
          {certificates.map((certificate) => (
            <article key={certificate._id} className="flex flex-col justify-between gap-2 rounded-card border border-ink-100 p-3 text-sm dark:border-ink-800 sm:flex-row sm:items-center">
              <div>
                <p className="font-medium text-ink-900 dark:text-white">
                  {[certificate.studentId?.user?.firstName, certificate.studentId?.user?.lastName].filter(Boolean).join(' ') || certificate.studentId?.enrollmentNumber || 'Student'}
                </p>
                <p className="text-ink-500">{certificate.certificateNumber} · Issued {new Date(certificate.issuedAt).toLocaleDateString()}</p>
              </div>
              <a className="font-medium text-ink-700 underline dark:text-ink-200"
                href={apiUrl(`/training-certificates/verify/${encodeURIComponent(certificate.certificateNumber)}`)} target="_blank" rel="noreferrer">
                Verification record
              </a>
              {certificate.pdfUrl && (
                <a className="font-medium text-ink-700 underline dark:text-ink-200"
                  href={certificate.pdfUrl} target="_blank" rel="noreferrer">
                  <Download size={16} className="mr-1 inline" /> Download
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-2 sm:flex-row">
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

      {verified && (
        <div className="flex items-start gap-4 rounded-card border border-teal-100 bg-teal-100/40 p-5">
          <Award size={32} className="text-teal-600" />
          <div>
            <p className="font-medium text-ink-900">{verified.courseId?.title}</p>
            <p className="text-sm text-ink-500">
              Issued to {[verified.studentId?.user?.firstName, verified.studentId?.user?.lastName].filter(Boolean).join(' ') || verified.studentId?.enrollmentNumber || 'student'} on{' '}
              {new Date(verified.issuedAt).toLocaleDateString()}
            </p>
            <p className="mt-1 text-xs text-ink-500">{verified.certificateNumber}</p>
          </div>
        </div>
      )}

      {(isError || (verified === null)) && !isFetching && (
        <p className="text-red-600">No certificate found with that number.</p>
      )}
    </div>
  );
}