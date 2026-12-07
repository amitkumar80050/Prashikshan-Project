import { useState } from 'react';
import { Download, Loader2, Printer, AlertCircle } from 'lucide-react';
import { apiUrl } from '../../../config/apiConfig';

export default function PDFExportButton({
  certificateId,
  certificateNumber = 'certificate',
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'icon'
  showPrint = false,
  className = '',
}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  const handleDownload = async () => {
    if (!certificateId) return;
    setDownloading(true);
    setError(null);

    try {
      const response = await fetch(apiUrl(`/certificates/${certificateId}/download`), {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to download certificate PDF (${response.status})`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Prashikshan-Certificate-${certificateNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err.message || 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50';

  const variants = {
    primary:
      'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md shadow-amber-500/20 hover:from-amber-700 hover:to-amber-800 focus:ring-amber-500 px-4 py-2.5',
    secondary:
      'bg-ink-900 text-white shadow-sm hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100 px-4 py-2.5',
    outline:
      'border border-ink-200 bg-white text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800 px-3.5 py-2',
    icon:
      'p-2 text-ink-600 hover:text-amber-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:text-amber-400 dark:hover:bg-ink-800 rounded-lg',
  };

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
        title="Download official PDF certificate"
      >
        {downloading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {variant !== 'icon' && <span>Generating PDF…</span>}
          </>
        ) : (
          <>
            <Download size={16} />
            {variant !== 'icon' && <span>Download PDF</span>}
          </>
        )}
      </button>

      {showPrint && (
        <button
          type="button"
          onClick={handlePrint}
          className={`${baseStyles} border border-ink-200 bg-white px-3.5 py-2.5 text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-800`}
          title="Print certificate"
        >
          <Printer size={16} />
          <span>Print</span>
        </button>
      )}

      {error && (
        <div className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400" role="alert">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
