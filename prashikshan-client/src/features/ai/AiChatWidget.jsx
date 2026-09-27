import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { useGetChatHistoryQuery, useSendChatMessageMutation } from './aiApi';

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const { data: history = [] } = useGetChatHistoryQuery(undefined, { skip: !open });
  const [sendChatMessage, { isLoading }] = useSendChatMessageMutation();
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessage('');
    await sendChatMessage(message);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-ink-900 text-paper shadow-card hover:bg-ink-700"
        aria-label="Open AI assistant"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-40 flex h-[28rem] w-80 flex-col rounded-card border border-ink-100 bg-paper shadow-card">
          <div className="flex items-center gap-2 border-b border-ink-100 p-3">
            <Sparkles size={16} className="text-amber-600" />
            <span className="font-display text-sm font-semibold text-ink-900">Prashikshan Assistant</span>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto p-3">
            {history.map((m) => (
              <div
                key={m._id}
                className={`max-w-[85%] rounded-card px-3 py-2 text-sm ${
                  m.role === 'user' ? 'ml-auto bg-ink-900 text-paper' : 'bg-ink-50 text-ink-700'
                }`}
              >
                {m.content}
              </div>
            ))}
            {history.length === 0 && (
              <p className="text-center text-xs text-ink-300">Ask me anything about internships, jobs, or courses.</p>
            )}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-ink-100 p-3">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message…"
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
            <button type="submit" disabled={isLoading} className="text-ink-700 hover:text-ink-900 disabled:opacity-40">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}