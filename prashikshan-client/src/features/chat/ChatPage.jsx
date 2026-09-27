import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useGetMyChatsQuery } from './chatApi';
import ConversationList from './ConversationList';
import ChatWindow from './ChatWindow';
import NewChatModal from './NewChatModal';
import Button from '../../components/Button';

export default function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGetMyChatsQuery();
  const chats = Array.isArray(data) ? data : [];
  const [newChatOpen, setNewChatOpen] = useState(false);

  return (
    <div className="flex h-[calc(100vh-8rem)] overflow-hidden rounded-card border border-ink-100 bg-paper shadow-card">
      <div className="flex w-80 shrink-0 flex-col border-r border-ink-100">
        <div className="flex items-center justify-between border-b border-ink-100 p-4">
          <h2 className="font-display text-lg font-semibold text-ink-900">Messages</h2>
          <button type="button" onClick={() => setNewChatOpen(true)} className="text-ink-500 hover:text-ink-900">
            <Plus size={18} />
          </button>
        </div>
        <ConversationList
          chats={chats}
          isLoading={isLoading}
          activeChatId={chatId}
          onSelect={(id) => navigate(`/chat/${id}`)}
        />
      </div>

      <div className="flex-1">
        {chatId ? (
          <ChatWindow chatId={chatId} />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-300">
            Select a conversation to start messaging.
          </div>
        )}
      </div>

      <NewChatModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onCreated={(chat) => {
          setNewChatOpen(false);
          navigate(`/chat/${chat._id}`);
        }}
      />
    </div>
  );
}