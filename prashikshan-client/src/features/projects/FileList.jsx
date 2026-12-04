import { Download, FileText, Image, Paperclip, Trash2 } from 'lucide-react';

function formatSize(size = 0) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileList({ files = [], canDelete = false, onDelete }) {
  if (!files.length) {
    return (
      <div className="rounded-xl border border-dashed border-ink-100 py-12 text-center">
        <Paperclip size={22} className="mx-auto text-ink-300" />
        <p className="mt-3 text-sm font-medium text-ink-700">No shared files yet</p>
        <p className="mt-1 text-xs text-ink-400">PDF, Word, and image files up to 10 MB.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-ink-50">
      {files.map((file) => (
        <div key={file._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            {file.mimeType?.startsWith('image/') ? <Image size={18} /> : <FileText size={18} />}
          </span>
          <div className="min-w-0 flex-1">
            <a href={file.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium text-ink-900 hover:text-violet-700 hover:underline">
              {file.filename}
            </a>
            <p className="mt-1 text-xs text-ink-400">
              {formatSize(file.size)}{file.uploadedAt && ` · ${new Date(file.uploadedAt).toLocaleDateString()}`}
            </p>
          </div>
          <a href={file.url} target="_blank" rel="noreferrer" aria-label={`Download ${file.filename}`} className="rounded-lg p-2 text-ink-400 hover:bg-ink-50 hover:text-violet-700">
            <Download size={17} />
          </a>
          {canDelete && (
            <button type="button" onClick={() => onDelete(file._id)} aria-label={`Remove ${file.filename}`} className="rounded-lg p-2 text-ink-300 hover:bg-red-50 hover:text-red-600">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
