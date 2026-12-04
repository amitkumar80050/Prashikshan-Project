import { useRef } from 'react';
import { Paperclip } from 'lucide-react';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

export default function AttachmentPicker({ onFileSelected, disabled = false, onError }) {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_SIZE) {
      onError?.('File size exceeds the 10MB limit.');
      e.target.value = '';
      return;
    }

    if (!ACCEPTED_TYPES.includes(file.mimetype) && !ACCEPTED_TYPES.includes(file.type)) {
      onError?.('File format not supported. Please upload an image, PDF, or Word document.');
      e.target.value = '';
      return;
    }

    onFileSelected(file);
    e.target.value = '';
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        title="Attach file or photo (max 10MB)"
        className="grid h-9 w-9 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 hover:text-ink-800 disabled:opacity-40 transition"
      >
        <Paperclip size={18} />
      </button>
    </>
  );
}
