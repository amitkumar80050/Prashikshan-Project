import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, MessageSquare, Sparkles, ShieldCheck, Search, X, FileText, ArrowRight } from 'lucide-react';
import { useGetMyChatsQuery, useSearchMessagesQuery } from './chatApi';
import ChatList from './components/ChatList';
import ChatWindow from './ChatWindow';
import NewChatModal from './NewChatModal';
import Modal from '../../components/Modal';
import { getSocket } from '../../services/socket';
import useAuth from '../../hooks/useAuth';

export default function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id;

  const { data: chats = [], isLoading, refetch } = useGetMyChatsQuery();
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  const { data: searchResults = [], isFetching: isSearchingMessages } = useSearchMessagesQuery(
    globalQuery.trim(),
    { skip: !searchModalOpen || !globalQuery.trim() }
  );

  // Socket presence tracking
  useEffect(() => {
    const socket = getSocket();

    // Query online users on mount
    socket.emit('presence:list', (res) => {
      if (res?.onlineUserIds) {
        setOnlineUserIds(res.onlineUserIds);
      }
    });

    const handleOnline = ({ userId }) => {
      setOnlineUserIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
    };

    const handleOffline = ({ userId }) => {
      setOnlineUserIds((prev) => prev.filter((id) => id !== userId));
    };

    const handleUpdate = ({ onlineUserIds: ids }) => {
      if (Array.isArray(ids)) setOnlineUserIds(ids);
    };

    const handleNewMessage = () => {
      refetch();
    };

    socket.on('presence:online', handleOnline);
    socket.on('presence:offline', handleOffline);
    socket.on('presence:update', handleUpdate);
    socket.on('message:new', handleNewMessage);
    socket.on('chat:message', handleNewMessage);

    return () => {
      socket.off('presence:online', handleOnline);
      socket.off('presence:offline', handleOffline);
      socket.off('presence:update', handleUpdate);
      socket.off('message:new', handleNewMessage);
      socket.off('chat:message', handleNewMessage);
    };
  }, [refetch]);

  const handleSelectSearchResult = (targetChatId) => {
    setSearchModalOpen(false);
    setGlobalQuery('');
    if (targetChatId) {
      navigate(`/chat/${targetChatId}`);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] overflow-hidden rounded-3xl border border-ink-100 bg-paper shadow-xl">
      {/* Sidebar: Conversation List */}
      <div
        className={`${
          chatId ? 'hidden md:flex' : 'flex'
        } w-full md:w-80 lg:w-96 shrink-0 flex-col border-r border-ink-100 bg-white/70 backdrop-blur`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-ink-100">
          <div>
            <h2 className="font-display text-base font-semibold text-ink-900 flex items-center gap-2">
              <MessageSquare size={18} className="text-violet-600" />
              Communications
            </h2>
            <p className="text-[11px] text-ink-400">Direct, group & team channels</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="grid h-8 w-8 place-items-center rounded-xl text-ink-500 hover:bg-ink-100 transition"
              title="Search all messages"
            >
              <Search size={16} />
            </button>
            <button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-violet-700 transition"
            >
              <Plus size={15} /> New Chat
            </button>
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-hidden">
          <ChatList
            chats={chats}
            activeChatId={chatId}
            onSelectChat={(id) => navigate(`/chat/${id}`)}
            currentUserId={currentUserId}
            onlineUserIds={onlineUserIds}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Main Conversation Area */}
      <div className={`${!chatId ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-paper`}>
        {chatId ? (
          <ChatWindow
            chatId={chatId}
            onlineUserIds={onlineUserIds}
            onBack={() => navigate('/chat')}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-paper">
            <div className="grid h-16 w-16 place-items-center rounded-3xl bg-violet-50 text-violet-700 mb-3 shadow-inner">
              <MessageSquare size={28} />
            </div>
            <h3 className="font-display text-lg font-semibold text-ink-900">
              Prashikshan Real-Time Communications
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-500">
              Encrypted direct messaging, group collaboration, project team channels, typing indicators, read receipts, and seamless file sharing.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewChatOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-violet-800 transition"
              >
                <Plus size={15} /> Start a Conversation
              </button>
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 transition"
              >
                <Search size={14} /> Search Messages
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Start New Conversation Modal */}
      <NewChatModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onCreated={(newChat) => {
          setNewChatOpen(false);
          refetch();
          if (newChat?._id) {
            navigate(`/chat/${newChat._id}`);
          }
        }}
      />

      {/* Global Message Search Modal */}
      <Modal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        title="Search Messages Across All Chats"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search keyword in your message history..."
              className="w-full rounded-xl border border-ink-100 bg-white py-2 pl-9 pr-3 text-xs text-ink-900 outline-none focus:border-violet-500"
              autoFocus
            />
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-ink-50 rounded-xl border border-ink-100 bg-white">
            {isSearchingMessages ? (
              <p className="p-4 text-center text-xs text-ink-400">Searching your messages...</p>
            ) : !globalQuery.trim() ? (
              <p className="p-4 text-center text-xs text-ink-400">
                Type a keyword above to find conversations and past discussions.
              </p>
            ) : searchResults.length === 0 ? (
              <p className="p-4 text-center text-xs text-ink-400">
                No messages match &ldquo;{globalQuery}&rdquo;.
              </p>
            ) : (
              searchResults.map((msg) => {
                const targetChatId = msg.chat?._id || msg.chat;
                const senderName = `${msg.sender?.firstName || ''} ${msg.sender?.lastName || ''}`.trim() || 'User';
                const chatTitle = msg.chat?.title || 'Direct Conversation';
                return (
                  <button
                    key={msg._id}
                    type="button"
                    onClick={() => handleSelectSearchResult(targetChatId)}
                    className="flex w-full items-start justify-between p-3 text-left hover:bg-violet-50/70 transition"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-900">
                        <span>{senderName}</span>
                        <span className="text-[10px] text-ink-400">in {chatTitle}</span>
                      </div>
                      <p className="text-xs text-ink-700 line-clamp-2 mt-0.5">
                        {msg.content || '📎 Attachment'}
                      </p>
                      <span className="text-[10px] text-ink-400 mt-1 block">
                        {new Date(msg.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <ArrowRight size={14} className="text-ink-400 shrink-0 mt-1" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}