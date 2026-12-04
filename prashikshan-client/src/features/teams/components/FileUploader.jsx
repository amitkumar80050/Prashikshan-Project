import { useState, useRef } from 'react';
import {
  UploadCloud,
  File,
  FileText,
  Image as ImageIcon,
  Archive,
  Code2,
  Trash2,
  Download,
  AlertCircle,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/Button';

function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function getFileIcon(category, mimeType = '') {
  if (category === 'image' || mimeType.startsWith('image/')) return ImageIcon;
  if (category === 'code' || mimeType.includes('javascript') || mimeType.includes('json') || mimeType.includes('html')) return Code2;
  if (category === 'archive' || mimeType.includes('zip') || mimeType.includes('tar')) return Archive;
  if (category === 'document' || mimeType.includes('pdf') || mimeType.includes('word')) return FileText;
  return File;
}

export default function FileUploader({
  files = [],
  currentUserId,
  isLeader = false,
  onUpload,
  onDelete,
  isLoading = false,
}) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = async (file) => {
    setUploadError('');
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setUploadError('File size exceeds the 15MB limit.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      await onUpload(formData);
    } catch (err) {
      setUploadError(err?.data?.message || err?.message || 'File upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const filteredFiles = files.filter((f) => {
    if (selectedCategory === 'all') return true;
    return f.category === selectedCategory;
  });

  return (
    <div className="space-y-5">
      {/* Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
          dragActive
            ? 'border-indigo-500 bg-indigo-50/50 dark:border-indigo-400 dark:bg-indigo-950/20'
            : 'border-ink-200 bg-white hover:border-indigo-300 hover:bg-ink-50/50 dark:border-ink-700 dark:bg-ink-900 dark:hover:border-ink-600'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 mb-3 shadow-xs">
          <UploadCloud size={24} />
        </div>

        <h4 className="text-sm font-semibold text-ink-900 dark:text-white">
          {isUploading ? 'Uploading file to workspace...' : 'Drop files here or click to browse'}
        </h4>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Supports Documents (PDF, DOCX), Images, Code files, and Archives (up to 15MB)
        </p>

        {uploadError && (
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-red-50 p-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle size={14} />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* Shared Files Header & Filters */}
      <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-xs dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-ink-100 dark:border-ink-800">
          <div>
            <h3 className="text-base font-semibold text-ink-900 dark:text-white flex items-center gap-2">
              <span>Shared Workspace Files</span>
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-bold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                {files.length}
              </span>
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
              Files and documents shared with the entire project team
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', 'document', 'image', 'code', 'archive'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  selectedCategory === cat
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900 shadow-xs'
                    : 'bg-ink-50 text-ink-600 hover:bg-ink-100 dark:bg-ink-800 dark:text-ink-400 dark:hover:bg-ink-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Files Grid / List */}
        <div className="mt-4 divide-y divide-ink-100 dark:divide-ink-800">
          {filteredFiles.length === 0 ? (
            <div className="py-10 text-center">
              <File className="mx-auto h-10 w-10 text-ink-300 dark:text-ink-600 mb-2" />
              <p className="text-sm font-medium text-ink-600 dark:text-ink-400">No files uploaded yet</p>
              <p className="text-xs text-ink-400 dark:text-ink-500 mt-1">
                Upload mockups, project specifications, diagrams, or assets to get started.
              </p>
            </div>
          ) : (
            filteredFiles.map((file) => {
              const Icon = getFileIcon(file.category, file.mimeType);
              const uploader = file.uploadedBy || {};
              const isUploader = uploader._id?.toString() === currentUserId?.toString();
              const canDelete = isUploader || isLeader;

              return (
                <div
                  key={file._id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between px-2 hover:bg-ink-50/50 dark:hover:bg-ink-800/30 rounded-lg transition-colors"
                >
                  {/* File Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-sm text-ink-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 truncate block transition-colors"
                        title={file.name}
                      >
                        {file.name}
                      </a>
                      <div className="flex items-center gap-2 text-xs text-ink-400 mt-0.5">
                        <span>{formatBytes(file.size)}</span>
                        <span>•</span>
                        <span>{new Date(file.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Avatar user={uploader} size="xs" />
                          <span className="truncate max-w-[120px]">
                            {uploader.firstName ? `${uploader.firstName} ${uploader.lastName || ''}` : 'Teammate'}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <a
                      href={file.url}
                      download={file.name}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 shadow-xs hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200 dark:hover:bg-ink-700 transition-colors"
                    >
                      <Download size={13} />
                      <span>Download</span>
                    </a>

                    {canDelete && onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(file._id)}
                        className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors"
                        title="Delete File"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
