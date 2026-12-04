import { useRef, useEffect } from 'react';
import { Check, CheckCheck, FileText, Download, ExternalLink, Image as ImageIcon } from 'lucide-react';

export default function MessageList({
  messages = [],
  currentUserId,
  isGroup = false,
  isLoading = false,
  onRetry,
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center text-xs text-ink-400">
        Loading conversation history...
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-ink-400">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-600 mb-2">
          👋
        </span>
        <p className="font-semibold text-ink-700 text-sm">No messages yet</p>
        <p className="text-ink-400 mt-1 max-w-xs">
          Send a greeting or ask a question to start the conversation!
        </p>
      </div>
    );
  }

  const renderContentWithMentions = (content, isMine) => {
    if (!content) return null;
    const parts = content.split(/(@[a-zA-Z0-9_\s]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        return (
          <span
            key={index}
            className={`inline-block rounded px-1 font-semibold ${
              isMine
                ? 'bg-white/20 text-white'
                : 'bg-violet-100 text-violet-800'
            }`}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.map((m) => {
        const sender = m.sender || {};
        const senderId = String(sender._id || sender.id || sender);
        const isMine = senderId === String(currentUserId);
        const senderName = `${sender.firstName || ''} ${sender.lastName || ''}`.trim() || 'User';
        const initials = `${sender.firstName?.[0] || 'U'}${sender.lastName?.[0] || ''}`.toUpperCase();

        const timeStr = new Date(m.createdAt || Date.now()).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        const isRead = Array.isArray(m.readBy) && m.readBy.length > 1;
        const attachUrl = m.attachmentUrl || m.attachment?.url;
        const attachName = m.attachment?.name || (attachUrl ? attachUrl.split('/').pop() : 'Attachment');
        const isImageAttachment =
          attachUrl &&
          (/\.(jpeg|jpg|png|webp|gif)$/i.test(attachUrl) || m.type === 'image');

        const isFailed = m.status === 'failed';
        const isSending = m.status === 'sending';

        return (
          <div
            key={m._id || m.clientMsgId || m.createdAt}
            className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
          >
            {/* Sender avatar for incoming messages */}
            {!isMine && (
              <div className="shrink-0 mb-0.5">
                {sender.profile?.avatar ? (
                  <img
                    src={sender.profile.avatar}
                    alt={senderName}
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-ink-100"
                  />
                ) : (
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-800">
                    {initials}
                  </div>
                )}
              </div>
            )}

            {/* Message Bubble Container */}
            <div className="flex flex-col items-end max-w-[78%] sm:max-w-[68%]">
              <div
                className={`w-full rounded-2xl p-3 shadow-xs transition ${
                  isMine
                    ? 'bg-violet-700 text-white rounded-br-xs'
                    : 'bg-white border border-ink-100 text-ink-900 rounded-bl-xs'
                } ${isFailed ? 'border-red-300 ring-1 ring-red-200' : ''}`}
              >
                {/* Group sender title */}
                {isGroup && !isMine && (
                  <p className="text-[11px] font-semibold text-violet-600 mb-1">
                    {senderName}
                  </p>
                )}

                {/* Attachment Preview */}
                {attachUrl && (
                  <div className="mb-2 overflow-hidden rounded-xl">
                    {isImageAttachment ? (
                      <a href={attachUrl} target="_blank" rel="noreferrer" className="block group">
                        <img
                          src={attachUrl}
                          alt="attachment"
                          className="max-h-60 w-full object-cover rounded-xl transition group-hover:opacity-95"
                        />
                      </a>
                    ) : (
                      <a
                        href={attachUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex items-center gap-2 rounded-xl p-2.5 text-xs transition ${
                          isMine
                            ? 'bg-white/15 text-white hover:bg-white/25'
                            : 'bg-ink-50 text-ink-800 hover:bg-ink-100'
                        }`}
                      >
                        <FileText size={18} className="shrink-0 text-violet-400" />
                        <span className="truncate flex-1 font-medium underline">
                          {attachName}
                        </span>
                        <Download size={14} className="shrink-0 opacity-80" />
                      </a>
                    )}
                  </div>
                )}

                {/* Message text with mention highlighting */}
                {m.content && (
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {renderContentWithMentions(m.content, isMine)}
                  </p>
                )}

                {/* Meta timestamp & double tick receipt */}
                <div
                  className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                    isMine ? 'text-violet-200' : 'text-ink-400'
                  }`}
                >
                  <span>{timeStr}</span>
                  {isMine && (
                    <span>
                      {isSending ? (
                        <span className="text-[9px] opacity-75">Sending...</span>
                      ) : isFailed ? (
                        <span className="text-[9px] text-red-200 font-semibold">Failed</span>
                      ) : isRead ? (
                        <CheckCheck size={13} className="text-teal-300" title="Read" />
                      ) : (
                        <Check size={13} className="opacity-80" title="Sent" />
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Retry button for failed messages */}
              {isFailed && (
                <button
                  type="button"
                  onClick={() => onRetry?.(m)}
                  className="mt-1 text-[10px] font-semibold text-red-600 hover:text-red-700 underline"
                >
                  Failed to send. Click to retry.
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
