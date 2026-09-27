import { useNavigate } from 'react-router-dom';
import { baseApi } from '../../app/api/baseApi';
import Dropdown from './Dropdown';
import { MessageSquare } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import useAuth from '../../hooks/useAuth';

// Minimal, correctly-matched endpoint against the real /chats route
// (kept separate from the older chatApi.js scaffold used by ChatWindow).
const topbarChatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listMyChatsForTopbar: builder.query({
      query: () => '/chats',
      providesTags: ['TopbarChats'],
    }),
  }),
});
const { useListMyChatsForTopbarQuery } = topbarChatApi;

export default function MessagesDropdown() {
  const { data, isLoading } = useListMyChatsForTopbarQuery();
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const chats = data?.data || [];

  const getChatLabel = (chat) => {
    if (chat.type === 'group') return chat.title || 'Group chat';
    const other = chat.participants?.find((p) => p._id !== user?.id);
    return other ? `${other.firstName} ${other.lastName}` : 'Conversation';
  };

  return (
    <Dropdown trigger={<MessageSquare size={18} />}>
      <div className="px-4 py-3 text-sm font-semibold border-b border-ink-100 dark:border-ink-800">
        {t('Messages')}
      </div>
      <div className="max-h-80 overflow-y-auto">
        {isLoading && <div className="px-4 py-6 text-center text-sm text-ink-400">Loading…</div>}
        {!isLoading && chats.length === 0 && (
          <div className="px-4 py-6 text-center text-sm text-ink-400">{t('No new messages')}</div>
        )}
        {chats.slice(0, 6).map((chat) => (
          <button
            key={chat._id}
            type="button"
            onClick={() => navigate(`/chat/${chat._id}`)}
            className="block w-full border-b border-ink-50 px-4 py-3 text-left text-sm last:border-0 hover:bg-ink-50 dark:border-ink-800 dark:hover:bg-ink-800"
          >
            <p className="font-medium">{getChatLabel(chat)}</p>
            {chat.lastMessage?.content && (
              <p className="mt-0.5 line-clamp-1 text-xs text-ink-400">{chat.lastMessage.content}</p>
            )}
          </button>
        ))}
      </div>
      {chats.length > 0 && (
        <button
          type="button"
          onClick={() => navigate('/chat')}
          className="block w-full border-t border-ink-100 px-4 py-2 text-center text-xs font-medium text-accent-600 hover:bg-ink-50 dark:border-ink-800 dark:hover:bg-ink-800"
        >
          View all messages
        </button>
      )}
    </Dropdown>
  );
}
