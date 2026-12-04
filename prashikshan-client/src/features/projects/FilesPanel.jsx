import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import {
  useDeleteProjectFileMutation,
  useGetProjectQuery,
  useUploadProjectFileMutation,
} from './projectApi';
import FileList from './FileList';

const ACCEPTED_FILES = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp';

export default function FilesPanel({ project, canAccess = false, isManager }) {
  const inputRef = useRef(null);
  const [uploadProjectFile, { isLoading: isUploading, error: uploadError }] = useUploadProjectFileMutation();
  const [deleteProjectFile, { error: deleteError }] = useDeleteProjectFileMutation();
  const { refetch } = useGetProjectQuery(project._id);
  const [localError, setLocalError] = useState('');
  const files = project.files || [];
  const canDelete = isManager;

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setLocalError('Files must be 10 MB or smaller.');
      return;
    }
    setLocalError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      await uploadProjectFile({ projectId: project._id, formData }).unwrap();
      await refetch();
    } catch (requestError) {
      setLocalError(requestError?.data?.message || 'Upload failed. Check the file type and try again.');
    }
  };
  const handleDelete = async (fileId) => {
    setLocalError('');
    try {
      await deleteProjectFile({ projectId: project._id, fileId }).unwrap();
      await refetch();
    } catch (requestError) {
      setLocalError(requestError?.data?.message || 'Unable to delete this file.');
    }
  };

  const error = localError || uploadError?.data?.message || deleteError?.data?.message;
  return (
    <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">Project files</h2>
          <p className="mt-1 text-sm text-ink-500">Share project briefs, designs, and supporting documents with your team.</p>
        </div>
        {canAccess && <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
        >
          <Upload size={16} /> {isUploading ? 'Uploading…' : 'Upload file'}
        </button>}
        {canAccess && <input ref={inputRef} type="file" accept={ACCEPTED_FILES} onChange={handleFileChange} className="hidden" />}
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
      <div className="mt-5">
        {!canAccess && !files.length
          ? <p className="rounded-xl border border-dashed border-ink-100 py-12 text-center text-sm text-ink-500">Join the project team to access shared files.</p>
          : <FileList files={files} canDelete={canDelete} onDelete={handleDelete} />}
      </div>
    </section>
  );
}
