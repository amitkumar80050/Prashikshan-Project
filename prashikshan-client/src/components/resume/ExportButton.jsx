import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Download } from 'lucide-react';
import { selectAccessToken } from '../../features/auth/authSlice';
import Button from '../Button';
import { apiUrl } from '../../config/apiConfig';

export default function ExportButton({ resumeId, fileNameHint = 'Student_Resume.pdf', onError }) {
  const [downloading, setDownloading] = useState(false);
  const reduxToken = useSelector(selectAccessToken);

  const handleExport = async () => {
    if (!resumeId || downloading) return;
    setDownloading(true);
    try {
      const token = reduxToken || localStorage.getItem('accessToken');
      const headers = {};
      if (token && token !== 'undefined' && token !== 'null') {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(apiUrl(`/resumes/${resumeId}/export`), {
        method: 'POST',
        credentials: 'include',
        headers,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || 'Could not generate PDF');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileNameHint.endsWith('.pdf') ? fileNameHint : `${fileNameHint}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      onError?.(err.message || 'PDF export failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Button variant="primary" size="sm" icon={Download} loading={downloading} onClick={handleExport}>
      {downloading ? 'Generating PDF…' : 'Export PDF'}
    </Button>
  );
}
