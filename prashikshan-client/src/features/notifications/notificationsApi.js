import {
  notificationApi,
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
  useClearReadNotificationsMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from './notificationApi';

export const notificationsApi = notificationApi;

// Backwards compatibility aliases
export const useListNotificationsQuery = useGetNotificationsQuery;
export const useMarkNotificationReadMutation = useMarkReadMutation;
export const useMarkAllNotificationsReadMutation = useMarkAllReadMutation;

export {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
  useClearReadNotificationsMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
};
