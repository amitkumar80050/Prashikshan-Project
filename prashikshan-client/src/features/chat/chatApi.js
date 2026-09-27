import { baseApi } from '../../app/api/baseApi';

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyChats: builder.query({
      query: () => '/chats',
      transformResponse: (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []),
      providesTags: ['Chat'],
    }),
    startChat: builder.mutation({
      query: (body) => ({ url: '/chats', method: 'POST', body }),
      invalidatesTags: ['Chat'],
    }),
    getChat: builder.query({ query: (chatId) => `/chats/${chatId}`, providesTags: ['Chat'] }),
    getMessages: builder.query({
      query: ({ chatId, ...params }) => ({ url: `/chats/${chatId}/messages`, params }),
      providesTags: ['Message'],
    }),
  }),
});

export const { useGetMyChatsQuery, useStartChatMutation, useGetChatQuery, useGetMessagesQuery } = chatApi;