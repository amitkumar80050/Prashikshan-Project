import { useEffect, useRef, useState } from 'react';
import { Send, Paperclip } from 'lucide-react';
import { useGetChatQuery, useGetMessagesQuery } from './chatApi';
import { getSocket } from '../../services/socket';
import useAuth from '../../hooks/useAuth';

export default function ChatWindow({ chatId }) {
  const { user } = useAuth();
  const { data: chat } = useGetChatQuery(chatId);
  const { data: initialMessages = [], isLoading } = useGetMessagesQuery({ chatId });
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const scrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('chat:join', chatId);

    const handleMessage = (message) => {
      if (message.chatId === chatId) setMessages((prev) => [...prev, message]);
    };
    const handleTyping = ({ chatId: incomingChatId, userId, isTyping }) => {
      if (incomingChatId === chatId && userId !== user?.id) {
        setTypingUser(isTyping ? userId : null);
      }
    };

    socket.on('chat:message', handleMessage);
    socket.on('chat:typing', handleTyping);

    return () => {
      socket.emit('chat:leave', chatId);
      socket.off('chat:message', handleMessage);
      socket.off('chat:typing', handleTyping);
    };
  }, [chatId, user?.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleTypingChange = (value) => {
    setText(value);
    const socket = getSocket();
    socket.emit('chat:typing', { chatId, isTyping: true });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('chat:typing', { chatId, isTyping: false });
    }, 1500);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const socket = getSocket();
    socket.emit('chat:send', { chatId, text }, (response) => {
      if (response?.error) console.error(response.error);
    });
    setText('');
  };

  const chatLabel = chat?.isGroup ? chat.groupName : chat?.participantIds.find((p) => p._id !== user?.id)?.name;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink-100 p-4">
        <h3 className="font-display text-base font-semibold text-ink-900">{chatLabel}</h3>
        {typingUser && <p className="text-xs text-ink-300">typing…</p>}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto p-4">
        {isLoading ? (
          <p className="text-sm text-ink-500">Loading messages…</p>
        ) : (
          messages.map((m) => (
            <div
              key={m._id}
              className={`max-w-[70%] rounded-card px-3 py-2 text-sm ${
                m.senderId === user?.id || m.senderId?._id === user?.id
                  ? 'ml-auto bg-ink-900 text-paper'
                  : 'bg-ink-50 text-ink-700'
              }`}
            >
              {m.text}
              {m.attachmentUrl && (
                <a href={m.attachmentUrl} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1 underline">
                  <Paperclip size={12} /> Attachment
                </a>
              )}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2 border-t border-ink-100 p-4">
        <input
          value={text}
          onChange={(e) => handleTypingChange(e.target.value)}
          placeholder="Type a message…"
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <button type="submit" className="text-ink-700 hover:text-ink-900">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}