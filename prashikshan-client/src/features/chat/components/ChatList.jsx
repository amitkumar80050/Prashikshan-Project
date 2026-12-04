import { useState } from 'react';
import { Users, Search, MessageSquare, Briefcase, User, Sparkles } from 'lucide-react';
import PresenceBadge from './PresenceBadge';

export default function ChatList({
  chats = [],
  activeChatId,
  onSelectChat,
  currentUserId,
  onlineUserIds = [],
  isLoading = false,
}) {
  const [filterText, setFilterText] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'direct' | 'group' | 'team'

  const filteredChats = chats.filter((c) => {
    // Category tab filter
    if (activeTab !== 'all') {
      if (activeTab === 'direct' && c.type !== 'direct') return false;
      if (activeTab === 'group' && c.type !== 'group') return false;
      if (activeTab === 'team' && c.type !== 'team') return false;
    }

    // Text search filter
    if (!filterText.trim()) return true;
    const term = filterText.toLowerCase();
    if (c.type === 'group' || c.type === 'team') {
      return (c.title || '').toLowerCase().includes(term);
    }
    const other = c.participants?.find((p) => String(p._id) !== String(currentUserId));
    const name = `${other?.firstName || ''} ${other?.lastName || ''}`.toLowerCase();
    return name.includes(term);
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="h-10 w-10 rounded-2xl bg-ink-100 shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-24 bg-ink-100 rounded" />
              <div className="h-2.5 w-36 bg-ink-50 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-paper">
      {/* Category Filter Pills */}
      <div className="p-2.5 pb-1 border-b border-ink-100 flex items-center gap-1 overflow-x-auto text-xs scrollbar-none">
        {[
          { id: 'all', label: 'All' },
          { id: 'direct', label: 'Direct', icon: User },
          { id: 'group', label: 'Groups', icon: Users },
          { id: 'team', label: 'Teams', icon: Briefcase },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
                isSelected
                  ? 'bg-violet-700 text-white shadow-xs'
                  : 'text-ink-600 hover:bg-ink-100'
              }`}
            >
              {Icon && <Icon size={12} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Filter Input */}
      <div className="p-3 border-b border-ink-100">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-xl border border-ink-100 bg-white py-1.5 pl-8 pr-3 text-xs text-ink-800 placeholder-ink-400 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-200 transition"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-ink-50">
        {filteredChats.length === 0 ? (
          <div className="p-8 text-center text-xs text-ink-400 space-y-1">
            <MessageSquare size={20} className="mx-auto text-ink-300 mb-1" />
            <p className="font-semibold text-ink-600">
              {filterText ? 'No conversations match your search.' : 'No conversations found'}
            </p>
            <p className="text-[11px] text-ink-400">
              {activeTab === 'all'
                ? 'Start a new 1-on-1, group, or team conversation above!'
                : `No conversations in the ${activeTab} category.`}
            </p>
          </div>
        ) : (
          filteredChats.map((chat) => {
            const isGroup = chat.type === 'group';
            const isTeam = chat.type === 'team';
            const otherParticipant = chat.participants?.find(
              (p) => String(p._id) !== String(currentUserId)
            );

            const title = isGroup || isTeam
              ? chat.title || (isTeam ? 'Team Channel' : 'Group Conversation')
              : `${otherParticipant?.firstName || 'User'} ${otherParticipant?.lastName || ''}`.trim();

            const isOnline =
              !isGroup &&
              !isTeam &&
              otherParticipant &&
              onlineUserIds.includes(String(otherParticipant._id));

            const isActive = String(chat._id) === String(activeChatId);
            const unread = chat.unreadCount || 0;

            const lastMsg = chat.lastMessage;
            const snippet = lastMsg
              ? lastMsg.content || (lastMsg.type === 'file' || lastMsg.type === 'image' ? '📎 Attachment' : 'Message')
              : 'Start the conversation';

            const timeStr = chat.lastActivityAt
              ? new Date(chat.lastActivityAt).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                })
              : '';

            return (
              <button
                key={chat._id}
                type="button"
                onClick={() => onSelectChat(chat._id)}
                className={`flex w-full items-center gap-3 p-3.5 text-left transition hover:bg-violet-50/50 ${
                  isActive ? 'bg-violet-50/90 border-r-2 border-violet-700' : ''
                }`}
              >
                {/* Avatar with Presence dot */}
                <div className="relative shrink-0">
                  {isTeam ? (
                    <div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-100 text-indigo-700 font-bold shadow-xs">
                      <Briefcase size={17} />
                    </div>
                  ) : isGroup ? (
                    <div className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-100 text-violet-700 font-bold shadow-xs">
                      <Users size={17} />
                    </div>
                  ) : otherParticipant?.profile?.avatar ? (
                    <img
                      src={otherParticipant.profile.avatar}
                      alt={title}
                      className="h-10 w-10 rounded-2xl object-cover ring-1 ring-ink-100"
                    />
                  ) : (
                    <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 font-display text-sm font-bold text-white shadow-xs">
                      {title[0] || 'U'}
                    </div>
                  )}

                  {!isGroup && !isTeam && (
                    <span className="absolute -bottom-0.5 -right-0.5 ring-2 ring-white rounded-full">
                      <PresenceBadge isOnline={isOnline} size="sm" />
                    </span>
                  )}
                </div>

                {/* Text and meta */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <p
                        className={`truncate text-xs ${
                          unread > 0 || isActive ? 'font-bold text-ink-900' : 'font-medium text-ink-800'
                        }`}
                      >
                        {title}
                      </p>
                      {isTeam && (
                        <span className="rounded bg-indigo-50 px-1.5 py-0.2 text-[9px] font-semibold text-indigo-700">
                          Team
                        </span>
                      )}
                    </div>
                    {timeStr && <span className="text-[10px] text-ink-400 shrink-0">{timeStr}</span>}
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-1">
                    <p
                      className={`truncate text-[11px] ${
                        unread > 0 ? 'font-semibold text-violet-900' : 'text-ink-500'
                      }`}
                    >
                      {snippet}
                    </p>
                    {unread > 0 && (
                      <span className="grid h-4 min-w-4 place-items-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white shrink-0">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
