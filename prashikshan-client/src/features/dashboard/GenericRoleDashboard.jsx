import { useNavigate } from 'react-router-dom';
import { useListNotificationsQuery } from '../notifications/notificationsApi';
import { useListAnnouncementsQuery } from '../admin/adminApi';
import useAuth from '../../hooks/useAuth';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { Bell, Megaphone } from 'lucide-react';

export default function GenericRoleDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: notifData, isLoading: notifLoading } = useListNotificationsQuery({ limit: 5 });
  const { data: announcementData, isLoading: announcementLoading } = useListAnnouncementsQuery();

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold text-ink-900 dark:text-white">Welcome back, {user?.firstName || 'User'}</h1>
      <p className="mb-6 text-sm capitalize text-ink-500 dark:text-ink-400">{user?.role?.replace(/_/g, ' ') || 'User'} dashboard</p>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Notifications */}
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900 transition-all hover:shadow-lg">
          <div className="mb-3 flex items-center gap-2">
            <Bell size={18} className="text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Recent Notifications</h3>
          </div>
          {notifLoading ? (
            <SkeletonCard />
          ) : (notifData?.data || []).length === 0 ? (
            <p className="text-sm text-ink-400 dark:text-ink-500">Nothing new right now.</p>
          ) : (
            <div className="space-y-2">
              {notifData.data.slice(0, 5).map((n) => (
                <div
                  key={n._id}
                  onClick={() => navigate(`/notifications/${n._id}`)}
                  className="cursor-pointer border-b border-ink-50 pb-2 text-sm last:border-0 dark:border-ink-800 transition-all hover:bg-ink-50 dark:hover:bg-ink-800 p-2 rounded -mx-2"
                >
                  <p className="font-medium text-ink-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-ink-400 dark:text-ink-500">{new Date(n.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
          {(notifData?.data || []).length > 0 && (
            <button
              onClick={() => navigate('/notifications')}
              className="mt-3 text-xs font-medium text-accent-600 hover:underline dark:text-accent-400"
            >
              View all →
            </button>
          )}
        </div>

        {/* Announcements */}
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900 transition-all hover:shadow-lg">
          <div className="mb-3 flex items-center gap-2">
            <Megaphone size={18} className="text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Announcements</h3>
          </div>
          {announcementLoading ? (
            <SkeletonCard />
          ) : (announcementData?.data || []).length === 0 ? (
            <p className="text-sm text-ink-400 dark:text-ink-500">No announcements right now.</p>
          ) : (
            <div className="space-y-2">
              {announcementData.data.slice(0, 5).map((a) => (
                <div
                  key={a._id}
                  className="border-b border-ink-50 pb-2 text-sm last:border-0 dark:border-ink-800 cursor-pointer transition-all hover:bg-ink-50 dark:hover:bg-ink-800 p-2 rounded -mx-2"
                >
                  <p className="font-medium text-ink-900 dark:text-white">{a.title}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-400 line-clamp-2">{a.body}</p>
                  <p className="text-xs text-ink-400 dark:text-ink-500 mt-1">{new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Section */}
      <div className="mt-6 rounded-card border border-ink-100 bg-gradient-to-br from-accent-50 to-white p-6 dark:border-ink-800 dark:bg-gradient-to-br dark:from-ink-800 dark:to-ink-900">
        <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-white">Getting Started</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button
            onClick={() => navigate('/profile')}
            className="rounded-card border border-ink-100 bg-white px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-50 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800 dark:hover:border-ink-700"
          >
            👤 View Profile
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="rounded-card border border-ink-100 bg-white px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-50 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800 dark:hover:border-ink-700"
          >
            ⚙️ Settings
          </button>
          <button
            onClick={() => navigate('/chat')}
            className="rounded-card border border-ink-100 bg-white px-4 py-3 text-sm font-medium text-ink-900 transition-all hover:bg-ink-50 hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800 dark:hover:border-ink-700"
          >
            💬 Messages
          </button>
        </div>
      </div>
    </div>
  );
}