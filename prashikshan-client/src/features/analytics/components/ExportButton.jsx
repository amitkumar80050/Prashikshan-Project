import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileJson, Loader2, Check } from 'lucide-react';
import { apiUrl } from '../../../config/apiConfig';

export default function ExportButton({
  type = 'placements',
  from = '',
  to = '',
  department = '',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedFormat, setExportedFormat] = useState(null);

  const handleDownload = async (format) => {
    setIsExporting(true);
    setIsOpen(false);

    try {
      const params = new URLSearchParams({
        type,
        format,
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        ...(department ? { department } : {}),
      });

      const token = localStorage.getItem('accessToken');
      const response = await fetch(apiUrl(`/analytics/export?${params.toString()}`), {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error('Export request failed');
      }

      if (format === 'csv') {
        const text = await response.text();
        const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${type}-analytics-report-${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const json = await response.json();
        const blob = new Blob([JSON.stringify(json.data || json, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${type}-analytics-report-${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      setExportedFormat(format);
      setTimeout(() => setExportedFormat(null), 3000);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        disabled={isExporting}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 shadow-xs hover:bg-ink-50 hover:text-ink-900 disabled:opacity-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800 transition"
      >
        {isExporting ? (
          <Loader2 size={14} className="animate-spin text-primary-500" />
        ) : exportedFormat ? (
          <Check size={14} className="text-emerald-500" />
        ) : (
          <Download size={14} className="text-ink-400" />
        )}
        <span>{isExporting ? 'Generating...' : exportedFormat ? 'Exported!' : 'Export Report'}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-44 rounded-xl border border-ink-100 bg-white py-1.5 shadow-lg backdrop-blur-md dark:border-ink-800 dark:bg-ink-900 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Download Format
          </div>

          <button
            type="button"
            onClick={() => handleDownload('csv')}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800 transition"
          >
            <FileSpreadsheet size={14} className="text-emerald-500" />
            <span>CSV Spreadsheet (.csv)</span>
          </button>

          <button
            type="button"
            onClick={() => handleDownload('json')}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800 transition"
          >
            <FileJson size={14} className="text-sky-500" />
            <span>JSON Document (.json)</span>
          </button>
        </div>
      )}
    </div>
  );
}
