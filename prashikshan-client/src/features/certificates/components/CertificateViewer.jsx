import { Award, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export default function CertificateViewer({ certificate, className = '' }) {
  if (!certificate) return null;

  const {
    title,
    type,
    recipientName,
    issuer,
    organization,
    certificateNumber,
    issuedAt,
    grade,
    duration,
    skills = [],
    description,
    qrCodeDataUrl,
    integrityHash,
    isRevoked,
  } = certificate;

  const typeTitles = {
    course_completion: 'CERTIFICATE OF COURSE COMPLETION',
    internship_completion: 'CERTIFICATE OF INTERNSHIP EXCELLENCE',
    project_completion: 'CERTIFICATE OF PROJECT MASTERY',
    training_completion: 'CERTIFICATE OF TECHNICAL TRAINING',
    custom: 'CERTIFICATE OF ACHIEVEMENT',
  };

  const certificateHeading = typeTitles[type] || 'CERTIFICATE OF COMPLETION';

  return (
    <div
      className={`relative mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border-8 border-ink-900 bg-[#FCFDFE] p-8 text-ink-900 shadow-2xl transition-all dark:border-ink-700 dark:bg-[#0F172A] dark:text-white print:m-0 print:border-4 print:p-6 print:shadow-none ${className}`}
      id="certificate-print-area"
    >
      {/* Inner Ornamental Border with Gold Hue */}
      <div className="relative rounded-xl border-2 border-amber-500/70 p-8 dark:border-amber-400/50 print:p-4">
        {/* Corner Accents */}
        <div className="absolute -top-2 -left-2 h-4 w-4 border-t-2 border-l-2 border-amber-600 dark:border-amber-400" />
        <div className="absolute -top-2 -right-2 h-4 w-4 border-t-2 border-r-2 border-amber-600 dark:border-amber-400" />
        <div className="absolute -bottom-2 -left-2 h-4 w-4 border-b-2 border-l-2 border-amber-600 dark:border-amber-400" />
        <div className="absolute -bottom-2 -right-2 h-4 w-4 border-b-2 border-r-2 border-amber-600 dark:border-amber-400" />

        {/* Top Header Badge */}
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30">
            <Award size={32} />
          </div>
          <p className="font-display text-xs font-bold tracking-[0.25em] text-ink-500 uppercase dark:text-ink-400">
            PRASHIKSHAN ACADEMIA-INDUSTRY INTERFACE
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-wide text-ink-950 sm:text-3xl dark:text-amber-300">
            {certificateHeading}
          </h2>
          <div className="mx-auto mt-3 h-0.5 w-32 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
        </div>

        {/* Body Recipient */}
        <div className="mt-6 text-center">
          <p className="text-sm font-medium text-ink-500 italic dark:text-ink-400">
            This credential is intentionally and proudly conferred upon
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
            {recipientName || 'Verified Scholar'}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-600 dark:text-ink-300">
            for successfully fulfilling all curriculum guidelines, capstone evaluations, and demonstrating applied mastery in
          </p>
          <h3 className="mt-2 font-display text-xl font-bold text-amber-700 sm:text-2xl dark:text-amber-400">
            {title}
          </h3>

          {description && (
            <p className="mx-auto mt-2 max-w-xl text-xs text-ink-500 italic dark:text-ink-400">
              "{description}"
            </p>
          )}

          {/* Badges row: Grade, Duration, Org */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
            {grade && (
              <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                Grade: {grade}
              </span>
            )}
            {duration && (
              <span className="rounded-full bg-blue-100 px-3 py-1 font-medium text-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
                Duration: {duration}
              </span>
            )}
            {organization && (
              <span className="rounded-full bg-ink-100 px-3 py-1 font-medium text-ink-800 dark:bg-ink-800 dark:text-ink-200">
                Host: {organization}
              </span>
            )}
          </div>

          {/* Skills pills */}
          {skills && skills.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {skills.map((s, i) => (
                <span
                  key={i}
                  className="rounded-md border border-ink-200 bg-white px-2 py-0.5 text-[11px] font-medium text-ink-700 shadow-2xs dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Dual Signatures and Seal */}
        <div className="mt-10 grid grid-cols-3 items-end gap-4 border-t border-ink-100 pt-6 text-center dark:border-ink-800">
          <div>
            <div className="mx-auto mb-1 h-0.5 w-32 bg-ink-400 dark:bg-ink-600" />
            <p className="font-display text-xs font-bold text-ink-800 dark:text-ink-200">
              {organization || 'Prashikshan Platform'}
            </p>
            <p className="text-[10px] text-ink-500">Authorized Academic Authority</p>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-600 bg-amber-50 p-1 text-center shadow-inner dark:border-amber-400 dark:bg-amber-950/50">
              <span className="text-[9px] font-black tracking-widest text-amber-800 uppercase dark:text-amber-300">
                OFFICIAL SEAL
              </span>
            </div>
            <p className="mt-1 font-mono text-[9px] text-ink-400">VERIFIED CREDENTIAL</p>
          </div>

          <div>
            <div className="mx-auto mb-1 h-0.5 w-32 bg-ink-400 dark:bg-ink-600" />
            <p className="font-display text-xs font-bold text-ink-800 dark:text-ink-200">
              {issuer}
            </p>
            <p className="text-[10px] text-ink-500">Lead Evaluator & Program Director</p>
          </div>
        </div>

        {/* Footer info: QR Code, Certificate ID, Hash */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-dashed border-ink-200 pt-4 text-[11px] text-ink-500 sm:flex-row dark:border-ink-800">
          <div className="space-y-0.5 text-center sm:text-left">
            <p>
              <strong className="text-ink-700 dark:text-ink-300">Certificate ID:</strong> {certificateNumber}
            </p>
            <p>
              <strong className="text-ink-700 dark:text-ink-300">Issued On:</strong>{' '}
              {issuedAt ? new Date(issuedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
            </p>
            {integrityHash && (
              <p className="font-mono text-[10px] text-ink-400">
                Fingerprint: {integrityHash.slice(0, 32)}…
              </p>
            )}
          </div>

          {qrCodeDataUrl && (
            <div className="flex items-center gap-2">
              <img src={qrCodeDataUrl} alt="Verification QR" className="h-14 w-14 rounded-md border border-ink-200 bg-white p-0.5 dark:border-ink-700" />
              <div className="text-left text-[10px] leading-tight">
                <span className="block font-semibold text-ink-700 dark:text-ink-300">Scan to Verify</span>
                <span className="text-ink-400">Public tamper check</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {isRevoked && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-950/20 backdrop-blur-2xs">
          <div className="rotate-[-15deg] rounded-2xl border-4 border-red-600 bg-white/95 px-8 py-4 text-center shadow-2xl dark:bg-ink-900/95">
            <p className="font-display text-3xl font-black text-red-600">REVOKED</p>
            <p className="mt-1 text-xs text-red-700 dark:text-red-300">This certificate is no longer valid</p>
          </div>
        </div>
      )}
    </div>
  );
}
