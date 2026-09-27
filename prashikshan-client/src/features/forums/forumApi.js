import { baseApi } from '../../app/api/baseApi';

export const forumApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getForumThreads: builder.query({ query: (params) => ({ url: '/forums', params }), providesTags: ['ForumThread'] }),
    createForumThread: builder.mutation({
      query: (body) => ({ url: '/forums', method: 'POST', body }),
      invalidatesTags: ['ForumThread'],
    }),
    getForumThread: builder.query({ query: (threadId) => `/forums/${threadId}`, providesTags: ['ForumThread'] }),
    getForumPosts: builder.query({ query: (threadId) => `/forums/${threadId}/posts`, providesTags: ['ForumPost'] }),
    createForumPost: builder.mutation({
      query: ({ threadId, body }) => ({ url: `/forums/${threadId}/posts`, method: 'POST', body: { body } }),
      invalidatesTags: ['ForumPost', 'ForumThread'],
    }),
  }),
});

export const {
  useGetForumThreadsQuery,
  useCreateForumThreadMutation,
  useGetForumThreadQuery,
  useGetForumPostsQuery,
  useCreateForumPostMutation,
} = forumApi;