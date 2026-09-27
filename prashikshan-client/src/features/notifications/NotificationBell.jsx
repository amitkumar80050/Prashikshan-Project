import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useGetNotificationsQuery, useGetUnreadCountQuery, useMarkReadMutation, useMarkAllReadMutation } from './notificationApi';
import { getSocket } from '../../services/socket';
import { baseApi } from '../../app/api/baseApi';
import { useDispatch } from 'react-redux';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: notifications = [] } = useGetNotificationsQuery({}, { skip: !open });
  const { data: unreadData } = useGetUnreadCountQuery();
  const [markRead] = useMarkReadMutation();
  const [markAllRead] = useMarkAllReadMutation();

  useEffect(() => {
    const socket = getSocket();
    const handleNew = () => {
      // A live notification arrived — invalidate cached queries so the
      // badge count and list refresh next time they're read.
      dispatch(baseApi.util.invalidateTags(['Notification']));
    };
    socket.on('notification:new', handleNew);
    return () => socket.off('notification:new', handleNew);
  }, [dispatch]);

  const handleClick = async (notification) => {
    if (!notification.isRead) await markRead(notification._id);
    setOpen(false);
    if (notification.link) navigate(notification.link);
  };

  const unreadCount = unreadData?.data?.count || 0;

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Notifications" className="relative">
        <Bell size={20} className="text-ink-700" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[10px] font-medium text-ink-900">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-8 z-50 w-80 rounded-card border border-ink-100 bg-paper shadow-card">
          <div className="flex items-center justify-between border-b border-ink-100 p-3">
            <span className="text-sm font-semibold text-ink-900">Notifications</span>
            <button type="button" onClick={() => markAllRead()} className="text-xs text-ink-500 hover:underline">
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => handleClick(n)}
                className={`flex w-full flex-col gap-0.5 border-b border-ink-100 p-3 text-left text-sm ${
                  n.isRead ? 'text-ink-500' : 'bg-amber-100/30 text-ink-900'
                }`}
              >
                <span className="font-medium">{n.title}</span>
                {n.body && <span className="text-xs text-ink-500">{n.body}</span>}
              </button>
            ))}
            {notifications.length === 0 && <p className="p-3 text-sm text-ink-300">No notifications yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}