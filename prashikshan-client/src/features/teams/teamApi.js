import { baseApi } from '../../app/api/baseApi';

export const teamApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // --- Teams ---
    getTeams: builder.query({
      query: (params) => ({ url: '/teams', params }),
      transformResponse: (res) => res.data || [],
      providesTags: ['Team'],
    }),
    getTeam: builder.query({
      query: (teamId) => `/teams/${teamId}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, teamId) => [{ type: 'Team', id: teamId }, 'Team'],
    }),
    createTeam: builder.mutation({
      query: (body) => ({ url: '/teams', method: 'POST', body }),
      invalidatesTags: ['Team'],
    }),
    updateTeam: builder.mutation({
      query: ({ teamId, ...body }) => ({ url: `/teams/${teamId}`, method: 'PATCH', body }),
      invalidatesTags: (result, error, { teamId }) => [{ type: 'Team', id: teamId }, 'Team'],
    }),
    deleteTeam: builder.mutation({
      query: (teamId) => ({ url: `/teams/${teamId}`, method: 'DELETE' }),
      invalidatesTags: ['Team'],
    }),

    // --- Members ---
    addTeamMember: builder.mutation({
      query: ({ teamId, ...body }) => ({ url: `/teams/${teamId}/members`, method: 'POST', body }),
      invalidatesTags: (result, error, { teamId }) => [{ type: 'Team', id: teamId }, 'Team'],
    }),
    updateMemberRole: builder.mutation({
      query: ({ teamId, memberId, role }) => ({
        url: `/teams/${teamId}/members/${memberId}`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: (result, error, { teamId }) => [{ type: 'Team', id: teamId }, 'Team'],
    }),
    removeTeamMember: builder.mutation({
      query: ({ teamId, memberId }) => ({
        url: `/teams/${teamId}/members/${memberId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { teamId }) => [{ type: 'Team', id: teamId }, 'Team'],
    }),

    // --- Tasks ---
    getTeamTasks: builder.query({
      query: ({ teamId, ...params }) => ({ url: `/teams/${teamId}/tasks`, params }),
      transformResponse: (res) => res.data || [],
      providesTags: ['TeamTask'],
    }),
    createTeamTask: builder.mutation({
      query: ({ teamId, ...body }) => ({ url: `/teams/${teamId}/tasks`, method: 'POST', body }),
      invalidatesTags: ['TeamTask', 'Team'],
    }),
    updateTeamTask: builder.mutation({
      query: ({ teamId, taskId, ...body }) => ({
        url: `/teams/${teamId}/tasks/${taskId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['TeamTask', 'Team'],
    }),
    moveTeamTask: builder.mutation({
      query: ({ teamId, taskId, status, targetOrder }) => ({
        url: `/teams/${teamId}/tasks/${taskId}/move`,
        method: 'PATCH',
        body: { status, targetOrder },
      }),
      invalidatesTags: ['TeamTask', 'Team'],
    }),
    deleteTeamTask: builder.mutation({
      query: ({ teamId, taskId }) => ({
        url: `/teams/${teamId}/tasks/${taskId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['TeamTask', 'Team'],
    }),
    addTeamTaskComment: builder.mutation({
      query: ({ teamId, taskId, text }) => ({
        url: `/teams/${teamId}/tasks/${taskId}/comments`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: ['TeamTask'],
    }),

    // --- Chat Messages ---
    getTeamMessages: builder.query({
      query: ({ teamId, ...params }) => ({ url: `/teams/${teamId}/messages`, params }),
      transformResponse: (res) => res.data || [],
      providesTags: ['TeamMessage'],
    }),
    sendTeamMessage: builder.mutation({
      query: ({ teamId, ...body }) => ({
        url: `/teams/${teamId}/messages`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['TeamMessage', 'Team'],
    }),

    // --- Files ---
    getTeamFiles: builder.query({
      query: ({ teamId, ...params }) => ({ url: `/teams/${teamId}/files`, params }),
      transformResponse: (res) => res.data || [],
      providesTags: ['TeamFile'],
    }),
    uploadTeamFile: builder.mutation({
      query: ({ teamId, formData }) => ({
        url: `/teams/${teamId}/files`,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['TeamFile', 'Team', 'TeamMessage'],
    }),
    deleteTeamFile: builder.mutation({
      query: ({ teamId, fileId }) => ({
        url: `/teams/${teamId}/files/${fileId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['TeamFile', 'Team'],
    }),
  }),
});

export const {
  useGetTeamsQuery,
  useGetTeamQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useAddTeamMemberMutation,
  useUpdateMemberRoleMutation,
  useRemoveTeamMemberMutation,
  useGetTeamTasksQuery,
  useCreateTeamTaskMutation,
  useUpdateTeamTaskMutation,
  useMoveTeamTaskMutation,
  useDeleteTeamTaskMutation,
  useAddTeamTaskCommentMutation,
  useGetTeamMessagesQuery,
  useSendTeamMessageMutation,
  useGetTeamFilesQuery,
  useUploadTeamFileMutation,
  useDeleteTeamFileMutation,
} = teamApi;
