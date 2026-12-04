import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  Sliders,
  Filter,
  Search,
  CheckCircle,
  Inbox,
  Sparkles,
} from 'lucide-react';
import {
  useGetNotificationsQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
  useClearReadNotificationsMutation,
} from './notificationApi';
import NotificationItem from './components/NotificationItem';
import PreferenceForm from './components/PreferenceForm';
import UnreadBadge from './components/UnreadBadge';
import Button from '../../components/Button';

const FILTER_TABS = [
  { id: 'all', label: 'All Notifications' },
  { id: 'unread', label: 'Unread' },
  { id: 'application_update', label: 'Applications' },
  { id: 'interview_scheduled', label: 'Interviews' },
  { id: 'message', label: 'Messages' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'certificate_issued', label: 'Certificates' },
  { id: 'new_posting', label: 'Opportunities' },
  { id: 'system', label: 'System' },
];

export default function NotificationCenterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeMainTab = searchParams.get('tab') === 'preferences' ? 'preferences' : 'feed';

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const queryParams = useMemo(() => {
    const params = { limit: 50 };
    if (activeFilter === 'unread') {
      params.unreadOnly = 'true';
    } else if (activeFilter !== 'all') {
      params.type = activeFilter;
    }
    if (searchQuery.trim()) {
      params.search = searchQuery.trim();
    }
    return params;
  }, [activeFilter, searchQuery]);

  const { data, isLoading, refetch } = useGetNotificationsQuery(queryParams);
  const [markRead] = useMarkReadMutation();
  const [markAllRead, { isLoading: isMarkingAll }] = useMarkAllReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  const [clearRead, { isLoading: isClearingRead }] = useClearReadNotificationsMutation();

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const setTab = (tabName) => {
    if (tabName === 'preferences') {
      setSearchParams({ tab: 'preferences' });
    } else {
      setSearchParams({});
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead().unwrap();
      refetch();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleClearRead = async () => {
    try {
      await clearRead().unwrap();
      refetch();
    } catch (err) {
      console.error('Failed to clear read notifications:', err);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ink-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-600 text-white shadow-xs">
              <Bell size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold text-ink-900">
                  Notification Center
                </h1>
                <UnreadBadge count={unreadCount} size="sm" />
              </div>
              <p className="text-xs text-ink-500">
                Centralized real-time notifications, delivery channels, and communication preferences.
              </p>
            </div>
          </div>
        </div>

        {/* Tab switch between Feed & Preferences */}
        <div className="flex items-center rounded-xl bg-ink-100/70 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('feed')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeMainTab === 'feed'
                ? 'bg-white text-ink-900 shadow-xs'
                : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <Inbox size={14} /> Notifications
            {unreadCount > 0 && (
              <span className="ml-1 rounded-full bg-violet-600 px-1.5 py-0.2 text-[10px] text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('preferences')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeMainTab === 'preferences'
                ? 'bg-white text-ink-900 shadow-xs'
                : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <Sliders size={14} /> Preferences
          </button>
        </div>
      </div>

      {/* Main Tab 1: Notifications Feed */}
      {activeMainTab === 'feed' && (
        <div className="space-y-4">
          {/* Action Bar & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-ink-100 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search in notification history..."
                className="w-full rounded-xl border border-ink-100 bg-ink-50/50 py-1.5 pl-8 pr-3 text-xs text-ink-900 placeholder-ink-400 outline-none focus:border-violet-500 focus:bg-white transition"
              />
            </div>

            <div className="flex items-center gap-2 justify-end">
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={isMarkingAll}
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 disabled:opacity-50 transition"
                >
                  <CheckCheck size={14} className="text-violet-600" />
                  {isMarkingAll ? 'Marking...' : 'Mark all as read'}
                </button>
              )}

              <button
                type="button"
                disabled={isClearingRead}
                onClick={handleClearRead}
                className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-500 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50/50 disabled:opacity-50 transition"
                title="Remove all read notifications from feed"
              >
                <Trash2 size={13} />
                Clear read
              </button>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-xl px-3 py-1.5 font-medium whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-violet-700 text-white shadow-xs font-semibold'
                      : 'bg-white border border-ink-100 text-ink-600 hover:bg-ink-50'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'unread' && unreadCount > 0 && (
                    <span className="ml-1.5 rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Notifications List */}
          {isLoading ? (
            <div className="p-12 text-center text-xs text-ink-400 space-y-3">
              <div className="h-6 w-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p>Loading your notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="rounded-3xl border border-ink-100 bg-white p-12 text-center shadow-xs space-y-3">
              <div className="grid h-16 w-16 place-items-center rounded-3xl bg-violet-50 text-violet-600 mx-auto shadow-inner">
                <CheckCircle size={28} />
              </div>
              <h3 className="font-display text-base font-semibold text-ink-900">
                {activeFilter === 'unread' ? "You're all caught up!" : 'No notifications found'}
              </h3>
              <p className="text-xs text-ink-500 max-w-sm mx-auto leading-relaxed">
                {searchQuery
                  ? `No notifications match "${searchQuery}". Try a different keyword.`
                  : activeFilter !== 'all'
                  ? `No notifications in the ${activeFilter} category.`
                  : 'Important updates regarding your applications, mentors, courses, and interviews will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <NotificationItem
                  key={n._id}
                  notification={n}
                  onMarkRead={(id) => markRead(id)}
                  onDelete={(id) => deleteNotification(id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Tab 2: Preferences */}
      {activeMainTab === 'preferences' && (
        <div className="animate-fade-in">
          <PreferenceForm />
        </div>
      )}
    </div>
  );
}
