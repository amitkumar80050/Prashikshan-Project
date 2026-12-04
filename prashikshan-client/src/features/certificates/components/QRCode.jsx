import { useState } from 'react';
import { QrCode, Copy, Check, Download, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function QRCode({
  dataUrl,
  verificationUrl,
  certificateNumber,
  size = 'md', // 'sm' | 'md' | 'lg'
  showActions = true,
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-36 h-36',
    lg: 'w-48 h-48',
  };

  const handleCopyUrl = async () => {
    if (!verificationUrl) return;
    try {
      await navigator.clipboard.writeText(verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownloadQr = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `QR-${certificateNumber || 'certificate'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`flex flex-col items-center rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900 ${className}`}>
      <div className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-ink-50 to-amber-50/50 p-2.5 dark:from-ink-950 dark:to-amber-950/20">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR Code for ${certificateNumber || 'Verification'}`}
            className={`${sizeClasses[size] || sizeClasses.md} rounded-lg object-contain mix-blend-multiply dark:mix-blend-normal`}
          />
        ) : (
          <div className={`${sizeClasses[size] || sizeClasses.md} flex flex-col items-center justify-center gap-2 rounded-lg bg-ink-100 text-ink-400 dark:bg-ink-800`}>
            <QrCode size={36} />
            <span className="text-xs">QR Loading</span>
          </div>
        )}
      </div>

      <div className="mt-2 text-center">
        <p className="text-xs font-semibold text-ink-700 dark:text-ink-200">Verifiable QR Code</p>
        <p className="text-[11px] text-ink-400 dark:text-ink-500">Scan to verify authenticity</p>
      </div>

      {showActions && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {verificationUrl && (
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-medium text-ink-700 transition hover:bg-ink-100 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
              title="Copy public verification link"
            >
              {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              <span>{copied ? 'Copied Link' : 'Copy Link'}</span>
            </button>
          )}

          {dataUrl && (
            <button
              type="button"
              onClick={handleDownloadQr}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-medium text-ink-700 transition hover:bg-ink-100 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
              title="Download QR code image"
            >
              <Download size={13} />
              <span>Save QR</span>
            </button>
          )}

          {certificateNumber && (
            <Link
              to={`/verify-certificate/${certificateNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50"
            >
              <ExternalLink size={13} />
              <span>Verify</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
