import { baseApi } from '../../app/api/baseApi';

export const projectApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // --- Projects ---
    getProjects: builder.query({
      query: (params) => ({ url: '/projects', params }),
      providesTags: ['Project'],
    }),
    getProject: builder.query({
      query: (projectId) => `/projects/${projectId}`,
      providesTags: ['Project'],
    }),
    createProject: builder.mutation({
      query: (body) => ({ url: '/projects', method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),
    updateProject: builder.mutation({
      query: ({ projectId, ...body }) => ({ url: `/projects/${projectId}`, method: 'PATCH', body }),
      invalidatesTags: ['Project'],
    }),
    deleteProject: builder.mutation({
      query: (projectId) => ({ url: `/projects/${projectId}`, method: 'DELETE' }),
      invalidatesTags: ['Project'],
    }),

    // --- Team ---
    addTeamMember: builder.mutation({
      query: ({ projectId, studentId }) => ({ url: `/projects/${projectId}/team`, method: 'POST', body: { studentId } }),
      invalidatesTags: ['Project'],
    }),
    removeTeamMember: builder.mutation({
      query: ({ projectId, studentId }) => ({ url: `/projects/${projectId}/team/${studentId}`, method: 'DELETE' }),
      invalidatesTags: ['Project'],
    }),

    // --- Milestones ---
    addMilestone: builder.mutation({
      query: ({ projectId, ...body }) => ({ url: `/projects/${projectId}/milestones`, method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),
    updateMilestone: builder.mutation({
      query: ({ projectId, milestoneId, ...body }) => ({
        url: `/projects/${projectId}/milestones/${milestoneId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Project'],
    }),
    deleteMilestone: builder.mutation({
      query: ({ projectId, milestoneId }) => ({
        url: `/projects/${projectId}/milestones/${milestoneId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Project'],
    }),

    // --- Kanban tasks ---
    createTask: builder.mutation({
      query: ({ projectId, ...body }) => ({ url: `/projects/${projectId}/tasks`, method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),
    updateTask: builder.mutation({
      query: ({ projectId, taskId, ...body }) => ({
        url: `/projects/${projectId}/tasks/${taskId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Project'],
    }),
    moveTask: builder.mutation({
      query: ({ projectId, taskId, ...body }) => ({
        url: `/projects/${projectId}/tasks/${taskId}/move`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Project'],
      // Optimistic update: Kanban drag-drop needs to feel instant rather
      // than waiting on a round-trip before the card visually moves.
      async onQueryStarted({ projectId, taskId, status, order }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          projectApi.util.updateQueryData('getProject', projectId, (draft) => {
            const task = draft.tasks.find((t) => t._id === taskId);
            if (task) {
              task.status = status;
              task.order = order;
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),
    deleteTask: builder.mutation({
      query: ({ projectId, taskId }) => ({ url: `/projects/${projectId}/tasks/${taskId}`, method: 'DELETE' }),
      invalidatesTags: ['Project'],
    }),

    // --- Comments & attachments ---
    addComment: builder.mutation({
      query: ({ projectId, taskId, text }) => ({
        url: `/projects/${projectId}/tasks/${taskId}/comments`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: ['Project'],
    }),
    uploadAttachment: builder.mutation({
      query: ({ projectId, taskId, formData }) => ({
        url: `/projects/${projectId}/tasks/${taskId}/attachments`,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Project'],
    }),

    // --- GitHub ---
    getGithubSummary: builder.query({
      query: (projectId) => `/projects/${projectId}/github`,
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useAddTeamMemberMutation,
  useRemoveTeamMemberMutation,
  useAddMilestoneMutation,
  useUpdateMilestoneMutation,
  useDeleteMilestoneMutation,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useMoveTaskMutation,
  useDeleteTaskMutation,
  useAddCommentMutation,
  useUploadAttachmentMutation,
  useGetGithubSummaryQuery,
} = projectApi;