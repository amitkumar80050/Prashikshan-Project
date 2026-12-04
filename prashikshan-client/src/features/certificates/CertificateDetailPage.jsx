import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Download,
  Printer,
  Share2,
  Copy,
  Check,
  ShieldCheck,
  ShieldAlert,
  Linkedin,
  AlertTriangle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  useGetCertificateByIdQuery,
  useRevokeCertificateMutation,
} from './certificateApi';
import CertificateViewer from './components/CertificateViewer';
import VerificationPanel from './components/VerificationPanel';
import PDFExportButton from './components/PDFExportButton';
import QRCode from './components/QRCode';

export default function CertificateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: certificate, isLoading, isError, error } = useGetCertificateByIdQuery(id);
  const [revokeCertificate, { isLoading: isRevoking }] = useRevokeCertificateMutation();

  const [copiedLink, setCopiedLink] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <Loader2 size={36} className="animate-spin text-amber-600" />
        <p className="mt-3 text-sm text-ink-500">Loading certificate details…</p>
      </div>
    );
  }

  if (isError || !certificate) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/40 dark:bg-red-950/20">
        <AlertTriangle size={36} className="mx-auto text-red-600" />
        <h2 className="mt-3 font-display text-lg font-bold text-red-900 dark:text-red-300">
          Certificate Not Found
        </h2>
        <p className="mt-1 text-sm text-red-700 dark:text-red-400">
          {error?.data?.message || 'The requested certificate could not be retrieved.'}
        </p>
        <Link to="/certificates" className="btn-secondary mt-5 inline-flex">
          Return to Wallet
        </Link>
      </div>
    );
  }

  const {
    _id,
    title,
    certificateNumber,
    issuedAt,
    issuer,
    organization,
    isRevoked,
    verificationUrl,
    qrCodeDataUrl,
  } = certificate;

  const publicVerificationUrl =
    verificationUrl || `${window.location.origin}/verify-certificate/${certificateNumber}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicVerificationUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const handleAddToLinkedIn = () => {
    const issueDate = new Date(issuedAt);
    const params = new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: title,
      organizationName: organization || 'Prashikshan Platform',
      issueYear: issueDate.getFullYear().toString(),
      issueMonth: (issueDate.getMonth() + 1).toString(),
      certUrl: publicVerificationUrl,
      certId: certificateNumber,
    });
    window.open(`https://www.linkedin.com/profile/add?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  const handleRevoke = async (e) => {
    e.preventDefault();
    if (!revokeReason.trim()) return;
    try {
      await revokeCertificate({ id: _id, reason: revokeReason.trim() }).unwrap();
      setShowRevokeModal(false);
      setRevokeReason('');
    } catch (err) {
      alert(err?.data?.message || 'Failed to revoke certificate');
    }
  };

  const canRevoke =
    ['college_admin', 'super_admin', 'company_hr', 'trainer'].includes(user?.role) && !isRevoked;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Link
          to="/certificates"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white"
        >
          <ArrowLeft size={16} />
          <span>Back to Certificate Wallet</span>
        </Link>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 shadow-sm hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800"
            title="Copy Public Verification Link"
          >
            {copiedLink ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            <span>{copiedLink ? 'Link Copied!' : 'Copy Verification Link'}</span>
          </button>

          <button
            type="button"
            onClick={handleAddToLinkedIn}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0A66C2]/30 bg-[#0A66C2]/10 px-3.5 py-2 text-xs font-semibold text-[#0A66C2] transition hover:bg-[#0A66C2]/20 dark:bg-[#0A66C2]/20 dark:text-[#70B5F9]"
            title="Add to LinkedIn profile certifications"
          >
            <Linkedin size={14} />
            <span>Add to LinkedIn</span>
          </button>

          <PDFExportButton
            certificateId={_id}
            certificateNumber={certificateNumber}
            showPrint={true}
            variant="primary"
          />

          {canRevoke && (
            <button
              type="button"
              onClick={() => setShowRevokeModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
            >
              <ShieldAlert size={14} />
              <span>Revoke</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content: Left Visual Certificate, Right Verification & QR Sidecar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Visual Certificate Representation */}
        <div className="lg:col-span-2 space-y-6">
          <CertificateViewer certificate={certificate} />
        </div>

        {/* Verification & Metadata Sidebar */}
        <div className="space-y-6">
          <VerificationPanel certificate={certificate} />

          <QRCode
            dataUrl={qrCodeDataUrl}
            verificationUrl={publicVerificationUrl}
            certificateNumber={certificateNumber}
            size="md"
            showActions={true}
          />
        </div>
      </div>

      {/* Revocation Modal */}
      {showRevokeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowRevokeModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-red-600">
              Revoke Certificate
            </h3>
            <p className="mt-1 text-xs text-ink-500">
              Revoking marks this credential as invalid on all public verification endpoints and notifies the recipient.
            </p>

            <form onSubmit={handleRevoke} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Reason for Revocation *
                </label>
                <textarea
                  rows={3}
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="e.g. Academic misconduct, mistaken issuance, or program incompletion..."
                  required
                  className="input mt-1 w-full text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRevokeModal(false)}
                  className="btn-secondary"
                  disabled={isRevoking}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRevoking}
                  className="btn-danger inline-flex items-center gap-1.5"
                >
                  {isRevoking ? <Loader2 size={14} className="animate-spin" /> : null}
                  <span>Confirm Revocation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
