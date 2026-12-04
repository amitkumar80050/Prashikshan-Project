import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Calendar,
  Building,
  CheckCircle2,
  ExternalLink,
  QrCode as QrCodeIcon,
  ShieldCheck,
  ShieldAlert,
  Share2,
  Copy,
  Check,
  Eye,
} from 'lucide-react';
import PDFExportButton from './PDFExportButton';
import QRCode from './QRCode';

export default function CertificateCard({ certificate, onQuickView }) {
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!certificate) return null;

  const {
    _id,
    title,
    type,
    issuer,
    organization,
    certificateNumber,
    issuedAt,
    grade,
    skills = [],
    qrCodeDataUrl,
    verificationUrl,
    isRevoked,
    revokedReason,
  } = certificate;

  const typeConfig = {
    course_completion: {
      label: 'Course Certificate',
      icon: BookOpen,
      badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      gradient: 'from-blue-600 to-indigo-700',
      accent: 'border-l-blue-600',
    },
    internship_completion: {
      label: 'Internship Certificate',
      icon: Briefcase,
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      gradient: 'from-emerald-600 to-teal-700',
      accent: 'border-l-emerald-600',
    },
    project_completion: {
      label: 'Project Certificate',
      icon: FolderKanban,
      badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800',
      gradient: 'from-purple-600 to-violet-700',
      accent: 'border-l-purple-600',
    },
    training_completion: {
      label: 'Training Certificate',
      icon: Award,
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      gradient: 'from-amber-600 to-orange-700',
      accent: 'border-l-amber-600',
    },
    custom: {
      label: 'Special Credential',
      icon: GraduationCap,
      badgeClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700',
      gradient: 'from-slate-700 to-slate-900',
      accent: 'border-l-slate-700',
    },
  };

  const currentType = typeConfig[type] || typeConfig.course_completion;
  const TypeIcon = currentType.icon;

  const handleCopyLink = async () => {
    const url = verificationUrl || `${window.location.origin}/verify-certificate/${certificateNumber}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  return (
    <>
      <article
        className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-xl dark:border-ink-800 dark:bg-ink-900 ${
          isRevoked ? 'opacity-80' : ''
        }`}
      >
        {/* Top Header Strip */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${currentType.badgeClass}`}
            >
              <TypeIcon size={13} />
              <span>{currentType.label}</span>
            </span>

            {isRevoked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-900/40 dark:text-red-300">
                <ShieldAlert size={12} />
                <span>Revoked</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                <ShieldCheck size={12} />
                <span>Verified</span>
              </span>
            )}
          </div>

          {/* Certificate Title */}
          <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink-900 group-hover:text-amber-600 dark:text-white dark:group-hover:text-amber-400">
            <Link to={`/certificates/${_id}`} className="hover:underline">
              {title}
            </Link>
          </h3>

          {/* Unique Identifier */}
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-ink-500 dark:text-ink-400">
              {certificateNumber}
            </span>
          </div>

          {/* Issuer & Org Details */}
          <div className="mt-3 space-y-1 text-xs text-ink-600 dark:text-ink-400">
            <div className="flex items-center gap-1.5">
              <Building size={13} className="shrink-0 text-ink-400" />
              <span className="truncate">{organization || 'Prashikshan Platform'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="shrink-0 text-ink-400" />
              <span>
                Issued {issuedAt ? new Date(issuedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
              </span>
              {grade && (
                <span className="ml-auto inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                  {grade}
                </span>
              )}
            </div>
          </div>

          {/* Skills Preview */}
          {skills && skills.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1">
              {skills.slice(0, 3).map((skill, index) => (
                <span
                  key={index}
                  className="rounded-md bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300"
                >
                  {skill}
                </span>
              ))}
              {skills.length > 3 && (
                <span className="rounded-md bg-ink-50 px-1.5 py-0.5 text-[11px] text-ink-400 dark:bg-ink-800">
                  +{skills.length - 3}
                </span>
              )}
            </div>
          )}

          {isRevoked && (
            <p className="mt-3 text-xs italic text-red-600 dark:text-red-400">
              Reason: {revokedReason || 'Revoked by institution'}
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 border-t border-ink-100 pt-3.5 dark:border-ink-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Link
                to={`/certificates/${_id}`}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800"
                title="View full certificate details"
              >
                <Eye size={14} />
                <span>Details</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"
                title="View Verifiable QR code"
              >
                <QrCodeIcon size={14} />
                <span>QR</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800"
                title="Copy public verification link"
              >
                {copiedLink ? <Check size={14} className="text-emerald-500" /> : <Share2 size={14} />}
              </button>
            </div>

            <PDFExportButton
              certificateId={_id}
              certificateNumber={certificateNumber}
              variant="outline"
              className="text-xs py-1.5 px-3"
            />
          </div>
        </div>
      </article>

      {/* QR Code Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 text-center">
              <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">
                Verifiable QR Code
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                {title} · {certificateNumber}
              </p>
            </div>

            <QRCode
              dataUrl={qrCodeDataUrl}
              verificationUrl={verificationUrl || `${window.location.origin}/verify-certificate/${certificateNumber}`}
              certificateNumber={certificateNumber}
              size="lg"
              showActions={true}
            />

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="btn-secondary mt-5 w-full justify-center"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
