import { baseApi } from '../../app/api/baseApi';

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyChats: builder.query({
      query: () => '/chats',
      transformResponse: (response) =>
        Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [],
      providesTags: ['Chat'],
    }),
    getChat: builder.query({
      query: (chatId) => `/chats/${chatId}`,
      transformResponse: (res) => res.data || res,
      providesTags: ['Chat'],
    }),
    getMessages: builder.query({
      query: ({ chatId, search, page = 1, limit = 50 }) => ({
        url: `/chats/${chatId}/messages`,
        params: { search: search || undefined, page, limit },
      }),
      transformResponse: (res) =>
        Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [],
      providesTags: ['Message'],
    }),
    sendMessage: builder.mutation({
      query: ({ chatId, ...body }) => ({
        url: `/chats/${chatId}/messages`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Message', 'Chat'],
    }),
    markChatRead: builder.mutation({
      query: (chatId) => ({
        url: `/chats/${chatId}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Chat'],
    }),
    createDirectChat: builder.mutation({
      query: (userId) => ({
        url: '/chats/direct',
        method: 'POST',
        body: { userId },
      }),
      invalidatesTags: ['Chat'],
    }),
    createGroupChat: builder.mutation({
      query: ({ title, participantIds }) => ({
        url: '/chats/group',
        method: 'POST',
        body: { title, participantIds },
      }),
      invalidatesTags: ['Chat'],
    }),
    startChat: builder.mutation({
      query: (body) => ({ url: '/chats', method: 'POST', body }),
      invalidatesTags: ['Chat'],
    }),
    searchChatUsers: builder.query({
      query: (query) => ({
        url: '/chats/users/search',
        params: { q: query || undefined },
      }),
      transformResponse: (res) => (Array.isArray(res?.data) ? res.data : []),
    }),
    createTeamChat: builder.mutation({
      query: (teamId) => ({
        url: `/chats/team/${teamId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Chat'],
    }),
    searchMessages: builder.query({
      query: (query) => ({
        url: '/chats/messages/search',
        params: { q: query || undefined },
      }),
      transformResponse: (res) => (Array.isArray(res?.data) ? res.data : []),
    }),
    uploadChatAttachment: builder.mutation({
      query: ({ chatId, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: `/chats/${chatId}/attachments`,
          method: 'POST',
          body: formData,
        };
      },
    }),
  }),
});

export const {
  useGetMyChatsQuery,
  useGetChatQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useMarkChatReadMutation,
  useCreateDirectChatMutation,
  useCreateGroupChatMutation,
  useCreateTeamChatMutation,
  useStartChatMutation,
  useLazySearchChatUsersQuery,
  useSearchChatUsersQuery,
  useSearchMessagesQuery,
  useLazySearchMessagesQuery,
  useUploadChatAttachmentMutation,
} = chatApi;