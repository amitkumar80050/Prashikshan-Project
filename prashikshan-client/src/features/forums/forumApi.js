import { baseApi } from '../../app/api/baseApi';

export const forumApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ---------------------------------------------------------
    // Questions
    // ---------------------------------------------------------
    getForumQuestions: builder.query({
      query: (params) => ({ url: '/forums/questions', params }),
      transformResponse: (response) => ({
        questions: response.data || [],
        pagination: response.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
      }),
      providesTags: ['ForumQuestion'],
    }),

    getForumQuestion: builder.query({
      query: (id) => `/forums/questions/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (result, error, id) => [{ type: 'ForumQuestion', id }, 'ForumQuestion'],
    }),

    createForumQuestion: builder.mutation({
      query: (body) => ({ url: '/forums/questions', method: 'POST', body }),
      invalidatesTags: ['ForumQuestion'],
    }),

    updateForumQuestion: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/forums/questions/${id}`, method: 'PUT', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'ForumQuestion', id }, 'ForumQuestion'],
    }),

    deleteForumQuestion: builder.mutation({
      query: (id) => ({ url: `/forums/questions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['ForumQuestion'],
    }),

    voteForumQuestion: builder.mutation({
      query: ({ id, value }) => ({
        url: `/forums/questions/${id}/vote`,
        method: 'POST',
        body: { value },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'ForumQuestion', id }, 'ForumQuestion'],
    }),

    pinForumQuestion: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/forums/questions/${id}/pin`,
        method: 'PATCH',
        body: { reason },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'ForumQuestion', id }, 'ForumQuestion', 'ForumAuditLog'],
    }),

    closeForumQuestion: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/forums/questions/${id}/close`,
        method: 'PATCH',
        body: { reason },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'ForumQuestion', id }, 'ForumQuestion', 'ForumAuditLog'],
    }),

    // ---------------------------------------------------------
    // Answers
    // ---------------------------------------------------------
    createForumAnswer: builder.mutation({
      query: ({ questionId, content }) => ({
        url: `/forums/questions/${questionId}/answers`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: (result, error, { questionId }) => [
        { type: 'ForumQuestion', id: questionId },
        'ForumQuestion',
        'ForumAnswer',
      ],
    }),

    updateForumAnswer: builder.mutation({
      query: ({ id, content, questionId }) => ({
        url: `/forums/answers/${id}`,
        method: 'PUT',
        body: { content },
      }),
      invalidatesTags: (result, error, { questionId }) => [
        { type: 'ForumQuestion', id: questionId },
        'ForumAnswer',
      ],
    }),

    deleteForumAnswer: builder.mutation({
      query: ({ id, questionId }) => ({
        url: `/forums/answers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { questionId }) => [
        { type: 'ForumQuestion', id: questionId },
        'ForumQuestion',
        'ForumAnswer',
      ],
    }),

    voteForumAnswer: builder.mutation({
      query: ({ id, value, questionId }) => ({
        url: `/forums/answers/${id}/vote`,
        method: 'POST',
        body: { value },
      }),
      invalidatesTags: (result, error, { questionId }) => [
        { type: 'ForumQuestion', id: questionId },
        'ForumAnswer',
      ],
    }),

    acceptForumAnswer: builder.mutation({
      query: ({ id, questionId }) => ({
        url: `/forums/answers/${id}/accept`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, { questionId }) => [
        { type: 'ForumQuestion', id: questionId },
        'ForumQuestion',
        'ForumAnswer',
      ],
    }),

    // ---------------------------------------------------------
    // Comments
    // ---------------------------------------------------------
    createForumComment: builder.mutation({
      query: (body) => ({ url: '/forums/comments', method: 'POST', body }),
      invalidatesTags: (result, error, body) => [
        { type: 'ForumQuestion', id: body.questionId || body.targetId },
        'ForumComment',
      ],
    }),

    deleteForumComment: builder.mutation({
      query: ({ id, questionId }) => ({ url: `/forums/comments/${id}`, method: 'DELETE' }),
      invalidatesTags: (result, error, { questionId }) => [
        { type: 'ForumQuestion', id: questionId },
        'ForumComment',
      ],
    }),

    // ---------------------------------------------------------
    // Reports & Moderation
    // ---------------------------------------------------------
    createForumReport: builder.mutation({
      query: (body) => ({ url: '/forums/reports', method: 'POST', body }),
      invalidatesTags: ['ForumReport'],
    }),

    getForumReports: builder.query({
      query: (params) => ({ url: '/forums/moderation/reports', params }),
      transformResponse: (response) => ({
        reports: response.data || [],
        pagination: response.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
      }),
      providesTags: ['ForumReport'],
    }),

    resolveForumReport: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/forums/moderation/reports/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['ForumReport', 'ForumAuditLog', 'ForumQuestion', 'ForumAnswer'],
    }),

    getForumAuditLogs: builder.query({
      query: (params) => ({ url: '/forums/moderation/audit-logs', params }),
      transformResponse: (response) => ({
        logs: response.data || [],
        pagination: response.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
      }),
      providesTags: ['ForumAuditLog'],
    }),

    // ---------------------------------------------------------
    // Meta (Tags & Stats)
    // ---------------------------------------------------------
    getForumTags: builder.query({
      query: () => '/forums/tags',
      transformResponse: (response) => response.data || [],
      providesTags: ['ForumQuestion'],
    }),

    getForumStats: builder.query({
      query: () => '/forums/stats',
      transformResponse: (response) => response.data || {},
      providesTags: ['ForumQuestion'],
    }),

    // ---------------------------------------------------------
    // Legacy support
    // ---------------------------------------------------------
    getForumThreads: builder.query({
      query: (params) => ({ url: '/forums/threads', params }),
      transformResponse: (response) => ({ items: response.data, meta: response.meta }),
      providesTags: ['ForumThread'],
    }),
    createForumThread: builder.mutation({
      query: (body) => ({ url: '/forums/threads', method: 'POST', body }),
      invalidatesTags: ['ForumThread', 'ForumQuestion'],
    }),
    getForumThread: builder.query({
      query: (threadId) => `/forums/threads/${threadId}`,
      transformResponse: (response) => response.data,
      providesTags: ['ForumThread', 'ForumQuestion'],
    }),
    getForumPosts: builder.query({
      query: (threadId) => `/forums/threads/${threadId}/posts`,
      transformResponse: (response) => response.data,
      providesTags: ['ForumPost', 'ForumAnswer'],
    }),
    createForumPost: builder.mutation({
      query: ({ threadId, content }) => ({ url: `/forums/threads/${threadId}/posts`, method: 'POST', body: { content } }),
      invalidatesTags: ['ForumPost', 'ForumThread', 'ForumQuestion', 'ForumAnswer'],
    }),
  }),
});

export const {
  useGetForumQuestionsQuery,
  useGetForumQuestionQuery,
  useCreateForumQuestionMutation,
  useUpdateForumQuestionMutation,
  useDeleteForumQuestionMutation,
  useVoteForumQuestionMutation,
  usePinForumQuestionMutation,
  useCloseForumQuestionMutation,
  useCreateForumAnswerMutation,
  useUpdateForumAnswerMutation,
  useDeleteForumAnswerMutation,
  useVoteForumAnswerMutation,
  useAcceptForumAnswerMutation,
  useCreateForumCommentMutation,
  useDeleteForumCommentMutation,
  useCreateForumReportMutation,
  useGetForumReportsQuery,
  useResolveForumReportMutation,
  useGetForumAuditLogsQuery,
  useGetForumTagsQuery,
  useGetForumStatsQuery,
  // Legacy
  useGetForumThreadsQuery,
  useCreateForumThreadMutation,
  useGetForumThreadQuery,
  useGetForumPostsQuery,
  useCreateForumPostMutation,
} = forumApi;
