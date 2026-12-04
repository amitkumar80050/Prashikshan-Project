import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bot, Send, Sparkles, ThumbsDown, ThumbsUp, UserRound } from 'lucide-react';
import {
  useGetChatHistoryQuery,
  useSendChatMessageMutation,
  useSendChatFeedbackMutation,
} from './aiApi';
import Button from '../../components/Button';

const CONTEXTS = [
  { id: 'general', label: 'General Career' },
  { id: 'resume', label: 'Resume Review' },
  { id: 'roadmap', label: 'Skill Roadmap' },
  { id: 'interview', label: 'Interview Prep' },
];

const STARTER_CHIPS = [
  'What skills should I learn next for a Full Stack Internship?',
  'How can I quantify impact in my project bullets?',
  'Give me a 4-week placement preparation schedule',
  'Ask me a technical React & Node.js interview question',
];

export default function AiCareerAssistant() {
  const [context, setContext] = useState('general');
  const [message, setMessage] = useState('');
  const [latestRecs, setLatestRecs] = useState([]);
  const [feedbackSent, setFeedbackSent] = useState({});

  const { data: historyRes, isLoading: historyLoading } = useGetChatHistoryQuery();
  const [sendMessage, { isLoading: isSending }] = useSendChatMessageMutation();
  const [sendFeedback] = useSendChatFeedbackMutation();

  const messages = historyRes?.data || [];

  const handleSend = async (textToSend) => {
    const trimmed = (textToSend ?? message).trim();
    if (!trimmed || isSending) return;
    setMessage('');
    try {
      const res = await sendMessage({ message: trimmed, context }).unwrap();
      if (res?.data?.recommendations) {
        setLatestRecs(res.data.recommendations);
      }
    } catch {
      // Handled via UI
    }
  };

  const handleFeedback = async (msgId, rating) => {
    setFeedbackSent((prev) => ({ ...prev, [msgId]: rating }));
    await sendFeedback({ messageId: msgId, rating }).catch(() => {});
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-white">
            AI Career Assistant
          </h2>
          <p className="text-xs text-ink-500">
            Context-aware career mentor grounded in your Prashikshan profile (read-only advisory mode).
          </p>
        </div>

        {/* ContextSelector */}
        <div className="flex flex-wrap gap-1.5">
          {CONTEXTS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setContext(c.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                context === c.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* SuggestionChips */}
      <div className="flex flex-wrap gap-2">
        {STARTER_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isSending}
            onClick={() => handleSend(chip)}
            className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-ink-50 px-3 py-1.5 text-xs text-ink-700 transition hover:border-primary-400 hover:bg-primary-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <Sparkles size={12} className="text-amber-500" /> {chip}
          </button>
        ))}
      </div>

      {/* ChatWindow */}
      <div className="h-[360px] overflow-y-auto rounded-2xl border border-ink-200 bg-ink-50/50 p-4 space-y-3 dark:border-ink-800 dark:bg-ink-950/40">
        {historyLoading ? (
          <p className="text-xs text-ink-400">Loading conversation history…</p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-xs text-ink-400">
            <Bot size={28} className="mb-2 text-primary-500" />
            <p className="font-semibold text-ink-700 dark:text-ink-300">Start a conversation</p>
            <p className="mt-1 max-w-sm">
              Pick a starter prompt above or ask about career paths, resume bullets, or interview prep.
            </p>
          </div>
        ) : (
          messages.map((m, idx) => {
            const isUser = m.role === 'user';
            const msgId = m._id || idx;
            return (
              <div key={msgId} className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white">
                    <Bot size={14} />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                      : 'border border-ink-200 bg-white text-ink-800 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                  {!isUser && (
                    <div className="mt-2 flex items-center gap-2 border-t border-ink-100 pt-1.5 text-[11px] text-ink-400 dark:border-ink-800">
                      <button
                        type="button"
                        onClick={() => handleFeedback(msgId, 'up')}
                        className={`hover:text-emerald-600 ${feedbackSent[msgId] === 'up' ? 'text-emerald-600' : ''}`}
                        title="Helpful"
                      >
                        <ThumbsUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msgId, 'down')}
                        className={`hover:text-red-600 ${feedbackSent[msgId] === 'down' ? 'text-red-600' : ''}`}
                        title="Not helpful"
                      >
                        <ThumbsDown size={12} />
                      </button>
                    </div>
                  )}
                </div>
                {isUser && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-200 text-ink-700 dark:bg-ink-700 dark:text-ink-200">
                    <UserRound size={14} />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Actionable RecommendationCards */}
      {latestRecs.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {latestRecs.map((rec, i) => (
            <Link
              key={i}
              to={rec.route}
              className="flex items-center justify-between rounded-xl border border-primary-200 bg-primary-50/50 px-3 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/30 dark:text-primary-300"
            >
              <span>{rec.label}</span>
              <ArrowUpRight size={14} />
            </Link>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask your AI Career Assistant anything (max 2,000 chars)…"
          className="w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
        <Button type="submit" variant="primary" size="sm" iconLeft={Send} loading={isSending} disabled={!message.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
