import useAuth from '../../hooks/useAuth';

export default function ConversationList({ chats = [], isLoading, activeChatId, onSelect }) {
  const { user } = useAuth();
  const safeChats = Array.isArray(chats) ? chats : [];

  if (isLoading) {
    return <p className="p-4 text-sm text-ink-500">Loading conversations…</p>;
  }

  if (safeChats.length === 0) {
    return <p className="p-4 text-sm text-ink-300">No conversations yet.</p>;
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {safeChats.map((chat) => {
        const label = chat.isGroup
          ? chat.groupName
          : chat.participantIds?.find((p) => p._id !== user?.id)?.name || 'Unknown';

        const isActive = chat._id === activeChatId;

        return (
          <button
            key={chat._id}
            type="button"
            onClick={() => onSelect(chat._id)}
            className={`flex w-full flex-col items-start border-b border-ink-50 px-4 py-3 text-left hover:bg-ink-50 ${
              isActive ? 'bg-ink-50' : ''
            }`}
          >
            <span className="text-sm font-medium text-ink-900">{label}</span>
            {chat.lastMessage?.text && (
              <span className="mt-0.5 line-clamp-1 text-xs text-ink-400">{chat.lastMessage.text}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
