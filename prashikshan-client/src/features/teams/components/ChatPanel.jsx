import { useState, useEffect, useRef } from 'react';
import {
  Send,
  Paperclip,
  Smile,
  Download,
  FileText,
  Image as ImageIcon,
  Clock,
  Sparkles,
} from 'lucide-react';
import { getSocket } from '../../../services/socket';
import Avatar from '../../../components/ui/Avatar';
import RoleBadge from './RoleBadge';
import Button from '../../../components/Button';

export default function ChatPanel({
  teamId,
  messages = [],
  currentUserId,
  currentUser,
  onSendMessage,
  onFileUpload,
  isSending = false,
}) {
  const [inputText, setInputText] = useState('');
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    scrollToBottom(false);
  }, [messages.length]);

  // Socket.io room connection and typing indicators
  useEffect(() => {
    if (!teamId) return;
    const socket = getSocket();

    // Join team socket room
    socket.emit('team:join', teamId);

    const handleTypingStart = ({ userId, userName }) => {
      if (userId !== currentUserId) {
        setTypingUsers((prev) => ({ ...prev, [userId]: userName || 'A teammate' }));
      }
    };

    const handleTypingStop = ({ userId }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    };

    socket.on('team:typing:start', handleTypingStart);
    socket.on('team:typing:stop', handleTypingStop);

    return () => {
      socket.emit('team:leave', teamId);
      socket.off('team:typing:start', handleTypingStart);
      socket.off('team:typing:stop', handleTypingStop);
    };
  }, [teamId, currentUserId]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    const socket = getSocket();

    socket.emit('team:typing:start', {
      teamId,
      userName: currentUser ? `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() : 'Teammate',
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('team:typing:stop', { teamId });
    }, 2000);
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || isSending) return;

    const content = inputText.trim();
    setInputText('');

    const socket = getSocket();
    socket.emit('team:typing:stop', { teamId });

    try {
      await onSendMessage({ content, type: 'text' });
    } catch (err) {
      // Revert in case of failure
      setInputText(content);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0] && onFileUpload) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      await onFileUpload(formData);
      e.target.value = '';
    }
  };

  const typingNames = Object.values(typingUsers);

  return (
    <div className="flex h-[620px] flex-col rounded-xl border border-ink-100 bg-white shadow-xs dark:border-ink-800 dark:bg-ink-900 overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-ink-100 px-5 py-3.5 dark:border-ink-800 bg-ink-50/50 dark:bg-ink-900">
        <div>
          <h3 className="text-sm font-semibold text-ink-900 dark:text-white flex items-center gap-2">
            <span>Team Workspace Chat</span>
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Live Socket.io Connected" />
          </h3>
          <p className="text-[11px] text-ink-500 dark:text-ink-400">
            Real-time discussions, progress updates, and file exchanges
          </p>
        </div>

        <span className="text-xs text-ink-400 font-medium">
          {messages.length} messages
        </span>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-ink-50/20 dark:bg-ink-950/20">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 mb-2">
              <Sparkles size={22} />
            </div>
            <h4 className="text-sm font-semibold text-ink-800 dark:text-ink-200">Start the conversation!</h4>
            <p className="text-xs text-ink-400 dark:text-ink-500 mt-1 max-w-sm">
              Send your first message or share files to collaborate with your team in real time.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const sender = msg.sender || {};
            const senderId = sender._id || sender.id;
            const isMe = senderId?.toString() === currentUserId?.toString();
            const isSystem = msg.type === 'system';

            if (isSystem) {
              return (
                <div key={msg._id || index} className="flex justify-center my-2">
                  <span className="rounded-full bg-ink-100 px-3 py-1 text-[11px] font-medium text-ink-500 dark:bg-ink-800 dark:text-ink-400 shadow-2xs">
                    {msg.content}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={msg._id || index}
                className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end`}
              >
                {/* Avatar */}
                {!isMe && <Avatar user={sender} size="sm" className="shrink-0 mb-1" />}

                {/* Message Bubble */}
                <div className={`flex flex-col max-w-[80%] ${isMe ? 'items-end' : 'items-start'}`}>
                  {/* Sender Name & Role */}
                  {!isMe && (
                    <div className="flex items-center gap-1.5 mb-1 pl-1">
                      <span className="text-xs font-semibold text-ink-800 dark:text-ink-200">
                        {sender.firstName} {sender.lastName || ''}
                      </span>
                      {sender.role && <RoleBadge role={sender.role} size="xs" showIcon={false} />}
                    </div>
                  )}

                  <div
                    className={`rounded-2xl px-4 py-2.5 shadow-xs text-xs sm:text-sm leading-relaxed ${
                      isMe
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-br-xs'
                        : 'bg-white text-ink-900 border border-ink-100 dark:bg-ink-800 dark:text-white dark:border-ink-700/80 rounded-bl-xs'
                    }`}
                  >
                    {/* Attachment if present */}
                    {msg.attachment && (
                      <div className="mb-2 rounded-lg bg-black/10 p-2 text-xs">
                        {msg.attachment.mimeType?.startsWith('image/') ? (
                          <img
                            src={msg.attachment.url}
                            alt={msg.attachment.name}
                            className="max-h-48 rounded object-cover mb-1"
                          />
                        ) : null}
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-medium">{msg.attachment.name}</span>
                          <a
                            href={msg.attachment.url}
                            download={msg.attachment.name}
                            target="_blank"
                            rel="noreferrer"
                            className="text-inherit hover:underline flex items-center gap-0.5 shrink-0"
                          >
                            <Download size={13} />
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Content */}
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>

                    {/* Time */}
                    <div
                      className={`text-[10px] mt-1 text-right ${
                        isMe ? 'text-indigo-200' : 'text-ink-400'
                      }`}
                    >
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : ''}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {typingNames.length > 0 && (
        <div className="px-5 py-1 text-[11px] text-indigo-600 dark:text-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20 italic animate-pulse">
          {typingNames.join(', ')} {typingNames.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="border-t border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-end gap-2">
          {/* File input */}
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg p-2 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200 transition-colors"
            title="Attach File"
          >
            <Paperclip size={18} />
          </button>

          {/* Text Area */}
          <textarea
            rows={1}
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
            className="flex-1 max-h-28 resize-none rounded-lg border border-ink-200 bg-ink-50/50 px-3 py-2 text-xs text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />

          {/* Send Button */}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!inputText.trim() || isSending}
            className="flex items-center gap-1.5 shrink-0 px-3 py-2"
          >
            <Send size={15} />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
