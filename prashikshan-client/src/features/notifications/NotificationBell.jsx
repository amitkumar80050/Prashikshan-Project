import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Sliders, CheckCheck, ArrowRight, ExternalLink } from 'lucide-react';
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
} from './notificationApi';
import { getSocket } from '../../services/socket';
import { baseApi } from '../../app/api/baseApi';
import { useDispatch } from 'react-redux';
import NotificationItem from './components/NotificationItem';
import UnreadBadge from './components/UnreadBadge';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data, refetch: refetchList } = useGetNotificationsQuery({ limit: 6 }, { skip: !open });
  const { data: unreadData, refetch: refetchUnread } = useGetUnreadCountQuery();
  const [markRead] = useMarkReadMutation();
  const [markAllRead, { isLoading: isMarkingAll }] = useMarkAllReadMutation();

  const notifications = data?.notifications || [];
  const unreadCount = unreadData?.unreadCount ?? unreadData?.count ?? 0;

  // Real-time socket events for notifications
  useEffect(() => {
    const socket = getSocket();

    const handleNew = () => {
      refetchUnread();
      if (open) refetchList();
      dispatch(baseApi.util.invalidateTags(['Notification']));
    };

    const handleRead = () => {
      refetchUnread();
      if (open) refetchList();
      dispatch(baseApi.util.invalidateTags(['Notification']));
    };

    const handleReadAll = () => {
      refetchUnread();
      if (open) refetchList();
      dispatch(baseApi.util.invalidateTags(['Notification']));
    };

    socket.on('notification:new', handleNew);
    socket.on('notification:read', handleRead);
    socket.on('notification:read_all', handleReadAll);

    return () => {
      socket.off('notification:new', handleNew);
      socket.off('notification:read', handleRead);
      socket.off('notification:read_all', handleReadAll);
    };
  }, [dispatch, open, refetchList, refetchUnread]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleNavigate = (link) => {
    setOpen(false);
    if (link) navigate(link);
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead().unwrap();
      refetchUnread();
      refetchList();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative grid h-9 w-9 place-items-center rounded-full text-ink-700 hover:bg-ink-100 hover:text-ink-900 transition dark:text-ink-300 dark:hover:bg-ink-800"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5">
            <UnreadBadge count={unreadCount} size="xs" />
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div className="absolute right-0 top-11 z-50 w-84 sm:w-96 rounded-3xl border border-ink-100 bg-white/95 backdrop-blur-md shadow-2xl animate-fade-in dark:border-ink-800 dark:bg-ink-900/95 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800">
            <div className="flex items-center gap-2">
              <span className="font-display text-xs font-bold text-ink-900 dark:text-white">
                Notifications
              </span>
              <UnreadBadge count={unreadCount} size="xs" />
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={isMarkingAll}
                  onClick={handleMarkAll}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 hover:underline dark:text-violet-400"
                >
                  <CheckCheck size={12} /> Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/notifications?tab=preferences');
                }}
                className="grid h-6 w-6 place-items-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700 transition"
                title="Notification preferences"
              >
                <Sliders size={13} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-84 overflow-y-auto divide-y divide-ink-50 p-2 space-y-1.5 dark:divide-ink-800">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-ink-400 space-y-1">
                <Bell size={24} className="mx-auto text-ink-300 mb-1" />
                <p className="font-medium text-ink-600">You&apos;re all caught up!</p>
                <p className="text-[11px] text-ink-400">No new notifications right now.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <NotificationItem
                  key={n._id}
                  notification={n}
                  compact={true}
                  onMarkRead={(id) => markRead(id)}
                  onNavigate={handleNavigate}
                />
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-ink-100 bg-ink-50/60 p-2 text-center dark:border-ink-800 dark:bg-ink-900">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/notifications');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline dark:text-violet-400"
            >
              View all notifications <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}