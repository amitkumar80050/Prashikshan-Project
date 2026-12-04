import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ExternalLink, Bell, Check } from 'lucide-react';
import { getSocket } from '../../../services/socket';
import { useMarkReadMutation } from '../notificationApi';

export default function NotificationToast() {
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();
  const [markRead] = useMarkReadMutation();

  useEffect(() => {
    const socket = getSocket();

    const handleNewNotification = (notification) => {
      if (!notification || !notification._id) return;

      const toastItem = {
        ...notification,
        toastId: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      };

      setToasts((prev) => [...prev.slice(-3), toastItem]); // Keep at most 4 toasts visible

      // Auto dismiss after 6 seconds
      setTimeout(() => {
        setToasts((current) => current.filter((t) => t.toastId !== toastItem.toastId));
      }, 6000);
    };

    socket.on('notification:new', handleNewNotification);

    return () => {
      socket.off('notification:new', handleNewNotification);
    };
  }, []);

  const handleDismiss = (toastId) => {
    setToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  };

  const handleView = async (toast) => {
    handleDismiss(toast.toastId);
    if (!toast.isRead) {
      await markRead(toast._id);
    }
    if (toast.link) {
      navigate(toast.link);
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.toastId}
          className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-violet-200/80 bg-white/95 backdrop-blur-md p-4 shadow-xl text-xs animate-slide-up transition"
        >
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700 shadow-2xs">
            <Bell size={16} />
          </div>

          <div className="flex-1 min-w-0 pr-1">
            <p className="font-semibold text-ink-900 truncate">{toast.title}</p>
            {toast.body && (
              <p className="text-ink-600 line-clamp-2 mt-0.5 text-[11px] leading-relaxed">
                {toast.body}
              </p>
            )}

            <div className="mt-2 flex items-center gap-3">
              {toast.link && (
                <button
                  type="button"
                  onClick={() => handleView(toast)}
                  className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:underline text-[11px]"
                >
                  View details <ExternalLink size={11} />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDismiss(toast.toastId)}
                className="text-[11px] text-ink-400 hover:text-ink-700"
              >
                Dismiss
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleDismiss(toast.toastId)}
            className="text-ink-400 hover:text-ink-700 p-0.5"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
