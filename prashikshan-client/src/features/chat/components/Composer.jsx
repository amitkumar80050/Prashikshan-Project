import { useState, useRef, useEffect } from 'react';
import { Send, X, FileText, Image, Smile } from 'lucide-react';
import AttachmentPicker from './AttachmentPicker';

const QUICK_EMOJIS = ['👍', '🙌', '🚀', '🎉', '💡', '🔥'];

export default function Composer({ onSend, onTyping, disabled = false }) {
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showEmojiBar, setShowEmojiBar] = useState(false);

  const typingTimeoutRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!selectedFile) {
      setFilePreview(null);
      return;
    }
    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      setFilePreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [selectedFile]);

  const handleTextChange = (e) => {
    const val = e.target.value;
    setText(val);
    setErrorMsg('');

    // Trigger typing event
    onTyping?.(true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onTyping?.(false);
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const clean = text.trim();
    if (!clean && !selectedFile) return;

    onTyping?.(false);
    clearTimeout(typingTimeoutRef.current);

    onSend({
      content: clean,
      file: selectedFile,
    });

    setText('');
    setSelectedFile(null);
    setFilePreview(null);
    setShowEmojiBar(false);
  };

  const addEmoji = (emoji) => {
    setText((prev) => prev + emoji);
    textareaRef.current?.focus();
  };

  return (
    <div className="border-t border-ink-100 bg-paper p-3 space-y-2">
      {errorMsg && (
        <div className="rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} className="text-red-900 ml-2">
            <X size={12} />
          </button>
        </div>
      )}

      {/* Selected File Preview Box */}
      {selectedFile && (
        <div className="relative inline-flex items-center gap-2.5 rounded-xl border border-violet-200 bg-violet-50/80 p-2 text-xs text-violet-950">
          {filePreview ? (
            <img src={filePreview} alt="preview" className="h-10 w-10 rounded-lg object-cover" />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-200 text-violet-800">
              <FileText size={18} />
            </span>
          )}
          <div className="min-w-0 pr-6">
            <p className="font-semibold truncate max-w-[200px]">{selectedFile.name}</p>
            <p className="text-[10px] text-violet-700">
              {(selectedFile.size / 1024).toFixed(0)} KB · Ready to send
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              setFilePreview(null);
            }}
            className="absolute top-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-violet-200/80 text-violet-800 hover:bg-violet-300"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Emoji Bar */}
      {showEmojiBar && (
        <div className="flex items-center gap-1.5 py-1 px-2 rounded-xl bg-ink-50/70 border border-ink-100 animate-fade-in">
          <span className="text-[11px] text-ink-400 font-medium mr-1">Quick reaction:</span>
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => addEmoji(emoji)}
              className="text-base p-1 hover:scale-125 transition-transform"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Main input bar */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <AttachmentPicker
          disabled={disabled}
          onFileSelected={(file) => setSelectedFile(file)}
          onError={(msg) => setErrorMsg(msg)}
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowEmojiBar((prev) => !prev)}
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 hover:text-ink-800 transition ${
            showEmojiBar ? 'bg-violet-100 text-violet-700' : ''
          }`}
          title="Quick emojis"
        >
          <Smile size={18} />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Write a message... (Enter to send, Shift+Enter for new line)"
          className="max-h-32 min-h-[38px] flex-1 resize-none rounded-xl border border-ink-100 bg-white py-2 px-3 text-xs sm:text-sm text-ink-900 placeholder-ink-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
        />

        <button
          type="submit"
          disabled={disabled || (!text.trim() && !selectedFile)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-700 text-white shadow-sm hover:bg-violet-800 disabled:opacity-40 disabled:pointer-events-none transition"
          title="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
