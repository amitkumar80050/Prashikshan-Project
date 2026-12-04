import ChatList from './components/ChatList';
import useAuth from '../../hooks/useAuth';

export default function ConversationList({ chats = [], isLoading, activeChatId, onSelect, onlineUserIds = [] }) {
  const { user } = useAuth();
  return (
    <ChatList
      chats={chats}
      isLoading={isLoading}
      activeChatId={activeChatId}
      onSelectChat={onSelect}
      currentUserId={user?._id || user?.id}
      onlineUserIds={onlineUserIds}
    />
  );
}
