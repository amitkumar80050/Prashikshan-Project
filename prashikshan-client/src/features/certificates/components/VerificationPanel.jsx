import { useState } from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, Copy, Check, Hash, Award, CheckCircle2, Lock, Building, User } from 'lucide-react';

export default function VerificationPanel({
  certificate,
  compact = false,
  className = '',
}) {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!certificate) return null;

  const {
    isValid,
    isTampered,
    isRevoked,
    revokedReason,
    revokedAt,
    certificateNumber,
    integrityHash,
    issuer,
    organization,
    issuerRole,
    issuedAt,
    grade,
    skills = [],
    completionEvidence,
    verificationUrl,
  } = certificate;

  const handleCopyHash = async () => {
    if (!integrityHash) return;
    try {
      await navigator.clipboard.writeText(integrityHash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } catch {}
  };

  const handleCopyLink = async () => {
    const url = verificationUrl || `${window.location.origin}/verify-certificate/${certificateNumber}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition-all ${
        isRevoked
          ? 'border-red-300 bg-red-50/70 dark:border-red-900/50 dark:bg-red-950/20'
          : isTampered
          ? 'border-amber-300 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/20'
          : 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/20'
      } ${className}`}
    >
      {/* Verification Status Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isRevoked
                ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
                : isTampered
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400'
                : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400'
            }`}
          >
            {isRevoked ? (
              <ShieldX size={24} />
            ) : isTampered ? (
              <ShieldAlert size={24} />
            ) : (
              <ShieldCheck size={24} />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isRevoked
                    ? 'bg-red-200 text-red-800 dark:bg-red-900/60 dark:text-red-300'
                    : isTampered
                    ? 'bg-amber-200 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
                    : 'bg-emerald-200 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                }`}
              >
                {isRevoked ? 'Certificate Revoked' : isTampered ? 'Integrity Mismatch' : 'Cryptographically Verified'}
              </span>
              <span className="text-xs text-ink-500">· Prashikshan Trust Anchor</span>
            </div>
            <h4 className="mt-1 font-display text-base font-semibold text-ink-900 dark:text-white">
              {isRevoked
                ? 'This certificate has been revoked'
                : isTampered
                ? 'Potential Tampering Detected'
                : 'Authentic & Tamper-Resistant Credential'}
            </h4>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-700 shadow-sm hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
          title="Copy verification link"
        >
          {copiedLink ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
          <span>{copiedLink ? 'Link Copied' : 'Share Link'}</span>
        </button>
      </div>

      {isRevoked && (
        <div className="mt-3 rounded-xl border border-red-200 bg-white p-3 text-xs text-red-700 dark:border-red-900/40 dark:bg-ink-900 dark:text-red-300">
          <strong>Revocation Reason:</strong> {revokedReason || 'Revoked by the issuing institution'}
          {revokedAt && (
            <span className="block mt-1 text-[11px] text-red-500">
              Revoked on {new Date(revokedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      )}

      {/* Grid of Verified Properties */}
      <div className={`mt-4 grid gap-3 text-xs ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'}`}>
        <div className="rounded-xl border border-ink-100 bg-white/80 p-3 dark:border-ink-800 dark:bg-ink-900/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Certificate ID</p>
          <p className="mt-1 font-mono font-semibold text-ink-900 dark:text-white">{certificateNumber}</p>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white/80 p-3 dark:border-ink-800 dark:bg-ink-900/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Issuing Body</p>
          <div className="mt-1 flex items-center gap-1.5 font-semibold text-ink-900 dark:text-white">
            <Building size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="truncate">{organization || 'Prashikshan Platform'}</span>
          </div>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white/80 p-3 dark:border-ink-800 dark:bg-ink-900/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Authorized Issuer</p>
          <div className="mt-1 flex items-center gap-1.5 font-semibold text-ink-900 dark:text-white">
            <User size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="truncate">{issuer}</span>
            {issuerRole && (
              <span className="rounded bg-ink-100 px-1.5 py-0.5 text-[10px] uppercase text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                {issuerRole}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white/80 p-3 dark:border-ink-800 dark:bg-ink-900/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Issue Date</p>
          <p className="mt-1 font-medium text-ink-900 dark:text-white">
            {issuedAt ? new Date(issuedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
          </p>
        </div>

        {grade && (
          <div className="rounded-xl border border-ink-100 bg-white/80 p-3 dark:border-ink-800 dark:bg-ink-900/80">
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Performance / Grade</p>
            <div className="mt-1 flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
              <Award size={14} />
              <span>{grade}</span>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-ink-100 bg-white/80 p-3 dark:border-ink-800 dark:bg-ink-900/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Public Privacy Safe</p>
          <div className="mt-1 flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
            <Lock size={14} />
            <span>Zero PII Exposed</span>
          </div>
        </div>
      </div>

      {/* Completion Evidence if present */}
      {completionEvidence && (completionEvidence.score !== undefined || completionEvidence.projectTitle || completionEvidence.remarks) && (
        <div className="mt-3 rounded-xl border border-ink-100 bg-white/80 p-3 text-xs dark:border-ink-800 dark:bg-ink-900/80">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">Verified Evidence</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            {completionEvidence.projectTitle && (
              <span><strong>Project:</strong> {completionEvidence.projectTitle}</span>
            )}
            {completionEvidence.score !== undefined && (
              <span><strong>Score:</strong> {completionEvidence.score}{completionEvidence.maxScore ? ` / ${completionEvidence.maxScore}` : ''}</span>
            )}
            {completionEvidence.percentage !== undefined && (
              <span><strong>Percentile:</strong> {completionEvidence.percentage}%</span>
            )}
            {completionEvidence.remarks && (
              <span className="italic text-ink-500">"{completionEvidence.remarks}"</span>
            )}
          </div>
        </div>
      )}

      {/* Skills Badges */}
      {skills && skills.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400 mb-1.5">Verified Skills & Competencies</p>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-0.5 text-xs font-medium text-ink-700 shadow-2xs dark:bg-ink-800 dark:text-ink-200"
              >
                <CheckCircle2 size={11} className="text-emerald-600 dark:text-emerald-400" />
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* SHA-256 Cryptographic Hash Anchor */}
      {integrityHash && (
        <div className="mt-4 rounded-xl border border-ink-200/60 bg-white/60 p-3 dark:border-ink-800/80 dark:bg-ink-950/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-500">
              <Hash size={13} />
              <span>SHA-256 Tamper-Proof Cryptographic Hash</span>
            </div>
            <button
              type="button"
              onClick={handleCopyHash}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-600 hover:text-amber-600 dark:text-ink-400 dark:hover:text-amber-400"
            >
              {copiedHash ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
              <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
            </button>
          </div>
          <p className="mt-1 break-all font-mono text-[11px] text-ink-700 dark:text-ink-300">
            {integrityHash}
          </p>
        </div>
      )}
    </div>
  );
}
