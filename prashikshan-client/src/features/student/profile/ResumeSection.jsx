import { useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { useUploadResumeMutation } from '../studentApi';
import { apiUrl } from '../../../config/apiConfig';

export default function ResumeSection({ resume }) {
  const [uploadResume, { isLoading }] = useUploadResumeMutation();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const downloadResume = async () => {
    setError('');
    try {
      const response = await fetch(apiUrl('/students/me/resume'), {
        headers: { authorization: `Bearer ${localStorage.getItem('accessToken') || ''}` },
        credentials: 'include',
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || 'Could not download your resume.');
      }
      const blobUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = resume?.originalName || 'resume';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (downloadError) {
      setError(downloadError.message || 'Could not download your resume.');
    }
  };

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSuccess('');
    if (file.size > 10 * 1024 * 1024) {
      setError('Resume must be 10 MB or smaller.');
      e.target.value = '';
      return;
    }
    const formData = new FormData();
    formData.append('resume', file);
    try {
      await uploadResume(formData).unwrap();
      setSuccess('Resume uploaded successfully.');
    } catch (uploadError) {
      setError(uploadError?.data?.message || 'Upload failed. Please try again.');
    }
  };

  return (
    <div className="max-w-md">
      {resume?.uploadedAt ? (
        <div className="mb-4 flex items-center gap-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <FileText size={24} className="text-accent-600" />
          <div className="flex-1">
            <p className="text-sm font-medium">Current resume (v{resume.version})</p>
            <p className="text-xs text-ink-400">Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</p>
          </div>
          {resume.url ? (
            <a href={resume.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-accent-600 hover:underline">View</a>
          ) : (
            <button type="button" onClick={downloadResume} className="text-xs font-medium text-accent-600 hover:underline">Download</button>
          )}
        </div>
      ) : (
        <p className="mb-4 text-sm text-ink-400">No resume uploaded yet.</p>
      )}

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-dashed border-ink-200 p-6 text-sm text-ink-500 hover:border-ink-400 dark:border-ink-700">
        <Upload size={18} />
        {isLoading ? 'Uploading…' : 'Upload new resume (PDF or Word)'}
        <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleChange} />
      </label>

      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      {success && <p role="status" className="mt-2 text-sm text-emerald-700">{success}</p>}
    </div>
  );
}
