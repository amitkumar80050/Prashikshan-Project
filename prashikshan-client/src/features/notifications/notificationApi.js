import { baseApi } from '../../app/api/baseApi';

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: (params) => ({ url: '/notifications', params }),
      transformResponse: (res) => {
        const notifications = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const meta = res?.meta || {};
        return { notifications, meta, unreadCount: meta.unreadCount || 0 };
      },
      providesTags: ['Notification'],
    }),

    getUnreadCount: builder.query({
      query: () => '/notifications/unread-count',
      transformResponse: (res) => res?.data || res || { unreadCount: 0, count: 0 },
      providesTags: ['Notification'],
    }),

    markRead: builder.mutation({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),

    markAllRead: builder.mutation({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),

    deleteNotification: builder.mutation({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notification'],
    }),

    clearReadNotifications: builder.mutation({
      query: () => ({
        url: '/notifications/clear-read',
        method: 'DELETE',
      }),
      invalidatesTags: ['Notification'],
    }),

    getNotificationPreferences: builder.query({
      query: () => '/notifications/preferences',
      transformResponse: (res) => res?.data || res,
      providesTags: ['NotificationPreference'],
    }),

    updateNotificationPreferences: builder.mutation({
      query: (body) => ({
        url: '/notifications/preferences',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['NotificationPreference'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
  useClearReadNotificationsMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} = notificationApi;