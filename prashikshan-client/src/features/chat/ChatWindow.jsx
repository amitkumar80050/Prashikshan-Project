import { useEffect, useRef, useState, useMemo } from 'react';
import {
  Search,
  X,
  Users,
  MoreVertical,
  ArrowLeft,
  Info,
  Briefcase,
  WifiOff,
  RefreshCw,
} from 'lucide-react';
import {
  useGetChatQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useMarkChatReadMutation,
  useUploadChatAttachmentMutation,
} from './chatApi';
import { getSocket } from '../../services/socket';
import useAuth from '../../hooks/useAuth';
import MessageList from './components/MessageList';
import Composer from './components/Composer';
import TypingIndicator from './components/TypingIndicator';
import PresenceBadge from './components/PresenceBadge';

export default function ChatWindow({ chatId, onBack, onlineUserIds = [] }) {
  const { user } = useAuth();
  const currentUserId = user?._id || user?.id;

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  const { data: chat, isLoading: isChatLoading, refetch: refetchChat } = useGetChatQuery(chatId);
  const {
    data: initialMessages = [],
    isLoading: isMessagesLoading,
    refetch: refetchMessages,
  } = useGetMessagesQuery({
    chatId,
    search: searchQuery.trim() || undefined,
  });

  const [sendMessageApi] = useSendMessageMutation();
  const [markChatRead] = useMarkChatReadMutation();
  const [uploadAttachment] = useUploadChatAttachmentMutation();

  // Keep local messages updated from RTK Query cache
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Mark chat as read on open
  useEffect(() => {
    if (chatId) {
      markChatRead(chatId);
    }
  }, [chatId, markChatRead]);

  // Socket setup for room subscription & real-time messaging
  useEffect(() => {
    if (!chatId) return;

    const socket = getSocket();
    setIsConnected(socket.connected);

    socket.emit('chat:join', chatId);

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit('chat:join', chatId);
      refetchMessages();
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNewMessage = (msg) => {
      const incomingChatId = String(msg.chat || msg.chatId || '');
      if (incomingChatId === String(chatId)) {
        setMessages((prev) => {
          // Avoid duplicate messages if already present
          const existingIdx = prev.findIndex(
            (existing) =>
              existing._id === msg._id ||
              (msg.clientMsgId && existing.clientMsgId === msg.clientMsgId)
          );
          if (existingIdx !== -1) {
            const next = [...prev];
            next[existingIdx] = { ...msg, status: 'sent' };
            return next;
          }
          return [...prev, { ...msg, status: 'sent' }];
        });

        // If from another user, mark as read
        const msgSenderId = String(msg.sender?._id || msg.sender?.id || msg.sender || '');
        if (msgSenderId !== String(currentUserId)) {
          socket.emit('message:read', { chatId, messageId: msg._id });
        }
      }
    };

    const handleReadReceipt = ({ messageId, userId }) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m._id === messageId) {
            const readBy = Array.isArray(m.readBy) ? [...m.readBy] : [];
            if (!readBy.some((r) => String(r.user || r) === String(userId))) {
              readBy.push({ user: userId, readAt: new Date() });
            }
            return { ...m, readBy };
          }
          return m;
        })
      );
    };

    const handleTypingStart = ({ chatId: incomingId, userId, userName }) => {
      if (incomingId === chatId && String(userId) !== String(currentUserId)) {
        const name = userName || 'Someone';
        setTypingUsers((prev) => (prev.includes(name) ? prev : [...prev, name]));
      }
    };

    const handleTypingStop = ({ chatId: incomingId, userId }) => {
      if (incomingId === chatId) {
        setTypingUsers([]);
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('message:new', handleNewMessage);
    socket.on('chat:message', handleNewMessage);
    socket.on('message:read', handleReadReceipt);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);

    return () => {
      socket.emit('chat:leave', chatId);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('message:new', handleNewMessage);
      socket.off('chat:message', handleNewMessage);
      socket.off('message:read', handleReadReceipt);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
    };
  }, [chatId, currentUserId, refetchMessages]);

  const isGroup = chat?.type === 'group';
  const isTeam = chat?.type === 'team';
  const otherParticipant = chat?.participants?.find(
    (p) => String(p._id) !== String(currentUserId)
  );

  const title = isTeam
    ? chat.title || 'Team Collaboration Channel'
    : isGroup
    ? chat.title || 'Group Conversation'
    : `${otherParticipant?.firstName || 'User'} ${otherParticipant?.lastName || ''}`.trim();

  const isOnline =
    !isGroup &&
    !isTeam &&
    otherParticipant &&
    onlineUserIds.includes(String(otherParticipant._id));

  // Sending message handler with retry support
  const handleSend = async ({ content, file, clientMsgId: retryMsgId }) => {
    let attachmentUrl = null;
    let attachmentType = 'text';
    let attachmentMeta = null;

    if (file) {
      try {
        const uploadRes = await uploadAttachment({ chatId, file }).unwrap();
        const data = uploadRes.data || uploadRes;
        attachmentUrl = data.url;
        attachmentType = file.type.startsWith('image/') ? 'image' : 'file';
        attachmentMeta = {
          url: data.url,
          name: file.name,
          size: file.size,
          mimeType: file.type,
        };
      } catch (err) {
        console.error('File upload failed:', err);
      }
    }

    const clientMsgId = retryMsgId || `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const optimisticMsg = {
      _id: clientMsgId,
      clientMsgId,
      chat: chatId,
      sender: {
        _id: currentUserId,
        firstName: user?.firstName || 'Me',
        lastName: user?.lastName || '',
        profile: user?.profile || {},
      },
      content,
      type: attachmentType,
      attachmentUrl,
      attachment: attachmentMeta,
      createdAt: new Date().toISOString(),
      readBy: [{ user: currentUserId, readAt: new Date() }],
      status: 'sending',
    };

    // Add optimistic message to UI immediately
    setMessages((prev) => {
      if (retryMsgId) {
        return prev.map((m) => (m.clientMsgId === retryMsgId ? optimisticMsg : m));
      }
      return [...prev, optimisticMsg];
    });

    const payload = {
      chatId,
      content,
      type: attachmentType,
      attachmentUrl,
      attachment: attachmentMeta,
      clientMsgId,
    };

    // Attempt Socket send first, fallback to REST API
    const socket = getSocket();
    let delivered = false;

    if (socket.connected) {
      socket.emit('message:send', payload, (res) => {
        if (res?.success) {
          delivered = true;
          setMessages((prev) =>
            prev.map((m) =>
              m.clientMsgId === clientMsgId
                ? { ...res.data, status: 'sent' }
                : m
            )
          );
        } else {
          // Socket send failed, trigger REST fallback
          fallbackRestSend(payload, clientMsgId);
        }
      });
    } else {
      fallbackRestSend(payload, clientMsgId);
    }
  };

  const fallbackRestSend = async (payload, clientMsgId) => {
    try {
      const res = await sendMessageApi(payload).unwrap();
      const data = res.data || res;
      setMessages((prev) =>
        prev.map((m) =>
          m.clientMsgId === clientMsgId ? { ...data, status: 'sent' } : m
        )
      );
    } catch (err) {
      console.error('Send message failed:', err);
      setMessages((prev) =>
        prev.map((m) =>
          m.clientMsgId === clientMsgId ? { ...m, status: 'failed' } : m
        )
      );
    }
  };

  const handleRetry = (failedMsg) => {
    handleSend({
      content: failedMsg.content,
      clientMsgId: failedMsg.clientMsgId || failedMsg._id,
    });
  };

  const handleTyping = (isTyping) => {
    const socket = getSocket();
    if (isTyping) {
      socket.emit('typing:start', { chatId });
    } else {
      socket.emit('typing:stop', { chatId });
    }
  };

  return (
    <div className="flex h-full flex-col bg-paper">
      {/* Reconnect notice */}
      {!isConnected && (
        <div className="flex items-center justify-between bg-amber-500/10 border-b border-amber-300 px-3 py-1.5 text-xs text-amber-800">
          <span className="flex items-center gap-1.5 font-medium">
            <WifiOff size={14} className="animate-pulse" />
            Connecting to real-time communication server...
          </span>
          <button
            type="button"
            onClick={() => refetchMessages()}
            className="flex items-center gap-1 underline text-[11px] font-semibold hover:text-amber-950"
          >
            <RefreshCw size={11} /> Refresh
          </button>
        </div>
      )}

      {/* Chat Window Header */}
      <div className="flex items-center justify-between border-b border-ink-100 p-3.5 bg-white/60 backdrop-blur">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="md:hidden grid h-8 w-8 place-items-center rounded-lg text-ink-600 hover:bg-ink-100"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {/* Avatar */}
          <div className="relative shrink-0">
            {isTeam ? (
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-100 text-indigo-700 font-bold shadow-xs">
                <Briefcase size={18} />
              </div>
            ) : isGroup ? (
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-100 text-violet-700 font-bold shadow-xs">
                <Users size={18} />
              </div>
            ) : otherParticipant?.profile?.avatar ? (
              <img
                src={otherParticipant.profile.avatar}
                alt={title}
                className="h-10 w-10 rounded-2xl object-cover ring-2 ring-violet-100"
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

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-sm font-semibold text-ink-900 truncate">
                {title}
              </h3>
              {isTeam && (
                <span className="rounded bg-indigo-100 px-1.5 py-0.2 text-[9px] font-bold text-indigo-800">
                  Team
                </span>
              )}
            </div>
            <p className="text-[11px] text-ink-500 truncate flex items-center gap-1.5">
              {isGroup || isTeam ? (
                <span>{chat?.participants?.length || 0} members · Active conversation</span>
              ) : (
                <PresenceBadge isOnline={isOnline} size="sm" showText />
              )}
            </p>
          </div>
        </div>

        {/* Right action icons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className={`grid h-8 w-8 place-items-center rounded-xl text-ink-600 hover:bg-ink-100 transition ${
              searchOpen ? 'bg-violet-100 text-violet-700' : ''
            }`}
            title="Search in conversation"
          >
            <Search size={16} />
          </button>
          <button
            type="button"
            onClick={() => setDetailsOpen((prev) => !prev)}
            className={`grid h-8 w-8 place-items-center rounded-xl text-ink-600 hover:bg-ink-100 transition ${
              detailsOpen ? 'bg-violet-100 text-violet-700' : ''
            }`}
            title="Conversation details"
          >
            <Info size={16} />
          </button>
        </div>
      </div>

      {/* In-chat Search Input Overlay */}
      {searchOpen && (
        <div className="flex items-center gap-2 border-b border-ink-100 bg-ink-50/70 px-3.5 py-2 animate-fade-in">
          <Search size={14} className="text-ink-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search keywords in this chat..."
            className="w-full bg-transparent text-xs text-ink-900 placeholder-ink-400 outline-none"
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs text-ink-400 hover:text-ink-700 mr-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            className="text-ink-400 hover:text-ink-700"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Details drawer for group members or mentor info */}
      {detailsOpen && (
        <div className="border-b border-ink-100 bg-violet-50/40 p-4 text-xs space-y-2 animate-fade-in">
          <div className="flex items-center justify-between font-semibold text-ink-900">
            <span>
              {isTeam
                ? 'Team Collaboration Members'
                : isGroup
                ? 'Group Participants'
                : 'Direct Conversation Details'}
            </span>
            <button
              type="button"
              onClick={() => setDetailsOpen(false)}
              className="text-ink-400 hover:text-ink-700"
            >
              <X size={14} />
            </button>
          </div>
          {isGroup || isTeam ? (
            <div className="max-h-36 overflow-y-auto space-y-1.5 pt-1">
              {chat?.participants?.map((p) => (
                <div key={p._id} className="flex items-center justify-between text-ink-700">
                  <span className="font-medium">
                    {p.firstName} {p.lastName}
                  </span>
                  <span className="text-[10px] text-ink-400 capitalize">
                    {p.role?.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-ink-600">
              Email: {otherParticipant?.email || 'N/A'} · Role:{' '}
              {otherParticipant?.role?.replace('_', ' ') || 'User'}
            </p>
          )}
        </div>
      )}

      {/* Message List */}
      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        isGroup={isGroup || isTeam}
        isLoading={isMessagesLoading}
        onRetry={handleRetry}
      />

      {/* Typing Indicator */}
      <TypingIndicator typingUser={typingUsers} />

      {/* Message Composer */}
      <Composer onSend={handleSend} onTyping={handleTyping} />
    </div>
  );
}