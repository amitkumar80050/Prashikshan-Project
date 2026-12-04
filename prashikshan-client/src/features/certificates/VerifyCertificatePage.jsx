import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Download,
  Search,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Copy,
  Check,
  Lock,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import {
  useLazyVerifyCertificateQuery,
  useLazyVerifyTrainingCertificateQuery,
} from './certificateApi';
import VerificationPanel from './components/VerificationPanel';
import CertificateViewer from './components/CertificateViewer';

const SAMPLE_CREDENTIALS = [
  { id: 'PRASH-INT-2026-0B3F2C5971', title: 'Full Stack Development', type: 'Internship' },
  { id: 'PRASH-CRS-2026-6622BB8451', title: 'Full Stack Web Engineering', type: 'Course' },
  { id: 'PRASH-CRS-2026-56D50E6206', title: 'Software Development', type: 'Course' },
  { id: 'PRASH-INT-2026-918FE59680', title: 'Full Stack Development', type: 'Internship' },
  { id: 'TRAIN-2026-WEB-001', title: 'Modern Web Development', type: 'Training' },
];

export default function VerifyCertificatePage() {
  const { certificateNumber: paramCertNumber } = useParams();
  const navigate = useNavigate();

  const [certNumber, setCertNumber] = useState(
    paramCertNumber && paramCertNumber !== 'search' ? paramCertNumber : ''
  );
  const [hasSearched, setHasSearched] = useState(
    Boolean(paramCertNumber && paramCertNumber !== 'search')
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const [
    triggerPlatformVerify,
    {
      data: platformCert,
      isFetching: isPlatformFetching,
    },
  ] = useLazyVerifyCertificateQuery();

  const [
    triggerTrainingVerify,
    {
      data: trainingCert,
      isFetching: isTrainingFetching,
    },
  ] = useLazyVerifyTrainingCertificateQuery();

  const verify = (number) => {
    if (!number) return;
    const cleanNumber = String(number).trim();
    if (!cleanNumber) return;
    setCertNumber(cleanNumber);
    setHasSearched(true);
    triggerPlatformVerify(cleanNumber);
    triggerTrainingVerify(cleanNumber);
  };

  useEffect(() => {
    if (paramCertNumber && paramCertNumber !== 'search') {
      const clean = paramCertNumber.trim();
      setCertNumber(clean);
      verify(clean);
    } else {
      setHasSearched(false);
    }
  }, [paramCertNumber]);

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    const clean = certNumber.trim();
    if (clean) {
      navigate(`/verify-certificate/${encodeURIComponent(clean)}`, { replace: true });
      verify(clean);
    }
  };

  const handleSampleClick = (sampleId) => {
    setCertNumber(sampleId);
    navigate(`/verify-certificate/${encodeURIComponent(sampleId)}`, { replace: true });
    verify(sampleId);
  };

  const handleClear = () => {
    setCertNumber('');
    setHasSearched(false);
    navigate('/verify-certificate', { replace: true });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const isFetching = isPlatformFetching || isTrainingFetching;

  // Resolve verified certificate details
  const isVerified = Boolean(
    (platformCert && platformCert.isValid) || trainingCert
  );
  const isRevoked = Boolean(platformCert?.isRevoked);
  const isTampered = Boolean(platformCert?.isTampered);

  // Normalize certificate object for display
  const certificateData = platformCert?.isValid
    ? {
        ...platformCert,
        studentName: platformCert.recipientName,
      }
    : trainingCert
    ? {
        isValid: true,
        certificateNumber: trainingCert.certificateNumber,
        title: trainingCert.courseId?.title || 'Training Program Completion',
        recipientName:
          [
            trainingCert.studentId?.user?.firstName,
            trainingCert.studentId?.user?.lastName,
          ]
            .filter(Boolean)
            .join(' ') ||
          trainingCert.studentId?.enrollmentNumber ||
          'Verified Student',
        issuer: 'Prashikshan LMS & Training Academy',
        organization: 'Prashikshan Platform',
        issuedAt: trainingCert.issuedAt,
        pdfUrl: trainingCert.pdfUrl,
        type: 'training_completion',
      }
    : platformCert; // pass through for revoked/tampered state

  return (
    <main className="min-h-screen bg-gradient-to-b from-ink-50 via-white to-amber-50/20 px-4 py-12 dark:from-ink-950 dark:via-ink-900 dark:to-ink-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Verification Header */}
        <header className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/25">
            <Award size={34} />
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
            Official Credential Verification
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-500 dark:text-ink-400">
            Verify the authenticity and integrity of Prashikshan certificates for courses, internships, projects, and technical training.
          </p>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-300">
            <Lock size={12} />
            <span>Privacy-Safe: Zero PII or private personal data exposed publicly</span>
          </div>
        </header>

        {/* Verification Search Box */}
        <form
          onSubmit={handleVerifySubmit}
          className="mx-auto flex max-w-2xl flex-col gap-2 rounded-2xl border border-ink-200/80 bg-white p-3 shadow-lg dark:border-ink-800 dark:bg-ink-900 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="Enter unique certificate number (e.g. PRASH-INT-2026-XXXX)"
              value={certNumber}
              onChange={(e) => setCertNumber(e.target.value)}
              required
              className="w-full rounded-xl border-0 bg-transparent py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-0 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={isFetching}
            className="btn-primary inline-flex items-center justify-center gap-2 whitespace-nowrap px-6 py-2.5"
          >
            <ShieldCheck size={16} />
            <span>{isFetching ? 'Verifying Credential…' : 'Verify Authenticity'}</span>
          </button>
        </form>

        {/* Quick Sample / Demo Credentials Strip */}
        <div className="mx-auto max-w-2xl rounded-2xl border border-ink-100 bg-white/70 p-4 text-xs dark:border-ink-800 dark:bg-ink-900/60">
          <div className="flex items-center gap-1.5 font-semibold text-ink-700 dark:text-ink-300">
            <Sparkles size={14} className="text-amber-500" />
            <span>Click any issued credential below for instant verification:</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SAMPLE_CREDENTIALS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSampleClick(sample.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  certNumber.toUpperCase().includes(sample.id)
                    ? 'border-amber-400 bg-amber-50 font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-ink-200 bg-ink-50 text-ink-700 hover:bg-ink-100 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700'
                }`}
              >
                <span className="font-mono">{sample.id}</span>
                <span className="text-[10px] text-ink-400">({sample.type})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isFetching && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
            <p className="mt-3 text-sm text-ink-500">Checking cryptographic integrity anchor…</p>
          </div>
        )}

        {/* Verified Result Card */}
        {isVerified && certificateData && !isFetching && (
          <div className="space-y-6">
            {/* Tamper Check Panel */}
            <VerificationPanel certificate={certificateData} />

            {/* Visual Certificate Representation */}
            <div className="overflow-hidden rounded-2xl shadow-xl">
              <CertificateViewer certificate={certificateData} />
            </div>

            {/* Quick Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-secondary inline-flex items-center gap-1.5 text-xs"
                >
                  {copiedLink ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  <span>{copiedLink ? 'Link Copied!' : 'Copy Verification Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="btn-outline inline-flex items-center gap-1 text-xs"
                >
                  <RotateCcw size={13} />
                  <span>Verify Another</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {certificateData.pdfUrl && (
                  <a
                    href={certificateData.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary inline-flex items-center gap-1.5 text-xs"
                  >
                    <Download size={14} />
                    <span>Download Official PDF</span>
                  </a>
                )}
                <Link
                  to="/certificates"
                  className="btn-outline inline-flex items-center gap-1.5 text-xs"
                >
                  <span>My Wallet</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Invalid or Tampered Result */}
        {!isVerified && hasSearched && !isFetching && (
          <div
            className={`rounded-2xl border p-8 text-center shadow-md ${
              isRevoked
                ? 'border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
                : isTampered
                ? 'border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'
                : 'border-red-200 bg-red-50/70 dark:border-red-900/40 dark:bg-red-950/20'
            }`}
          >
            <div
              className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${
                isRevoked
                  ? 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300'
                  : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300'
              }`}
            >
              {isRevoked ? <ShieldX size={32} /> : <ShieldAlert size={32} />}
            </div>

            <h3 className="font-display text-xl font-bold text-ink-900 dark:text-white">
              {isRevoked
                ? 'Certificate Has Been Revoked'
                : isTampered
                ? 'Integrity Hash Verification Failed'
                : 'Certificate Not Found or Invalid'}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600 dark:text-ink-400">
              {isRevoked
                ? `This certificate was revoked by the issuing institution. Reason: ${
                    platformCert?.revokedReason || 'Revoked'
                  }`
                : isTampered
                ? 'The cryptographic integrity hash does not match our anchor. This certificate may have been altered or tampered with.'
                : 'No certificate records matched the provided number. Please check for typographical errors and verify the identifier.'}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleClear}
                className="btn-primary inline-flex items-center gap-1.5 text-xs"
              >
                <RotateCcw size={14} />
                <span>Clear & Try Another Number</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
