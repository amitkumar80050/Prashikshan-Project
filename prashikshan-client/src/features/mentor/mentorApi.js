import { baseApi } from '../../app/api/baseApi';

export const mentorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardSummary: builder.query({ query: () => '/mentors/dashboard' }),

    getMyMentees: builder.query({ query: () => '/mentors/mentees', providesTags: ['Mentor'] }),

    getMySessions: builder.query({
      query: (params) => ({ url: '/mentors/sessions/mine', params }),
      providesTags: ['Mentor'],
    }),
    scheduleSession: builder.mutation({
      query: (body) => ({ url: '/mentors/sessions', method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    completeSession: builder.mutation({
      query: ({ sessionId, ...body }) => ({ url: `/mentors/sessions/${sessionId}/complete`, method: 'PATCH', body }),
      invalidatesTags: ['Mentor'],
    }),
    cancelSession: builder.mutation({
      query: (sessionId) => ({ url: `/mentors/sessions/${sessionId}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['Mentor'],
    }),

    getMyProjects: builder.query({ query: () => '/mentors/projects', providesTags: ['Project'] }),
    reviewProject: builder.mutation({
      query: ({ projectId, ...body }) => ({ url: `/mentors/projects/${projectId}/reviews`, method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),
    getProjectReviews: builder.query({ query: (projectId) => `/mentors/projects/${projectId}/reviews` }),

    giveFeedback: builder.mutation({
      query: (body) => ({ url: '/mentors/feedback', method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    getMyGivenFeedback: builder.query({
      query: (params) => ({ url: '/mentors/feedback/mine', params }),
      providesTags: ['Mentor'],
    }),

    scheduleWebinar: builder.mutation({
      query: (body) => ({ url: '/mentors/webinars', method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    getMyWebinars: builder.query({ query: () => '/mentors/webinars/mine' }),
  }),
});

export const {
  useGetDashboardSummaryQuery,
  useGetMyMenteesQuery,
  useGetMySessionsQuery,
  useScheduleSessionMutation,
  useCompleteSessionMutation,
  useCancelSessionMutation,
  useGetMyProjectsQuery,
  useReviewProjectMutation,
  useGetProjectReviewsQuery,
  useGiveFeedbackMutation,
  useGetMyGivenFeedbackQuery,
  useScheduleWebinarMutation,
  useGetMyWebinarsQuery,
} = mentorApi;