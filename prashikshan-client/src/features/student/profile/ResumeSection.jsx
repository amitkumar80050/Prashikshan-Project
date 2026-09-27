import { FileText, Upload } from 'lucide-react';
import { useUploadResumeMutation } from '../studentApi';

export default function ResumeSection({ resume }) {
  const [uploadResume, { isLoading, error }] = useUploadResumeMutation();

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    await uploadResume(formData).unwrap();
  };

  return (
    <div className="max-w-md">
      {resume?.url ? (
        <div className="mb-4 flex items-center gap-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <FileText size={24} className="text-accent-600" />
          <div className="flex-1">
            <p className="text-sm font-medium">Current resume (v{resume.version})</p>
            <p className="text-xs text-ink-400">Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</p>
          </div>
          <a href={resume.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-accent-600 hover:underline">
            View
          </a>
        </div>
      ) : (
        <p className="mb-4 text-sm text-ink-400">No resume uploaded yet.</p>
      )}

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-dashed border-ink-200 p-6 text-sm text-ink-500 hover:border-ink-400 dark:border-ink-700">
        <Upload size={18} />
        {isLoading ? 'Uploading…' : 'Upload new resume (PDF or Word)'}
        <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleChange} />
      </label>

      {error && <p className="mt-2 text-sm text-red-600">{error.data?.message || 'Upload failed.'}</p>}
    </div>
  );
}