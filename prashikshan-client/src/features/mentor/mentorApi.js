import { baseApi } from '../../app/api/baseApi';

export const mentorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMentorMarketplace: builder.query({ query: (params) => ({ url: '/mentors/marketplace', params }), transformResponse: (res) => res.data }),
    getMyMentorProfile: builder.query({ query: () => '/mentors/profile/me', transformResponse: (res) => res.data, providesTags: ['Mentor'] }),
    saveMyMentorProfile: builder.mutation({ query: (body) => ({ url: '/mentors/profile/me', method: 'PUT', body }), transformResponse: (res) => res.data, invalidatesTags: ['Mentor'] }),
    getMentorRequests: builder.query({ query: () => '/mentors/requests/mine', transformResponse: (res) => res.data, providesTags: ['Mentor'] }),
    requestMentor: builder.mutation({ query: ({ mentorId, ...body }) => ({ url: `/mentors/requests/${mentorId}`, method: 'POST', body }), invalidatesTags: ['Mentor'] }),
    respondToMentorRequest: builder.mutation({ query: ({ requestId, status }) => ({ url: `/mentors/requests/${requestId}/respond`, method: 'POST', body: { status } }), invalidatesTags: ['Mentor'] }),
    getDashboardSummary: builder.query({ query: () => '/mentors/dashboard', transformResponse: (res) => res.data }),

    getMyMentees: builder.query({ query: () => '/mentors/mentees', transformResponse: (res) => res.data, providesTags: ['Mentor'] }),

    getMySessions: builder.query({
      query: (params) => ({ url: '/mentors/sessions/mine', params }),
      transformResponse: (res) => res.data,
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
    rateMentorSession: builder.mutation({
      query: ({ sessionId, rating, feedback }) => ({ url: `/mentors/sessions/${sessionId}/rating`, method: 'PATCH', body: { rating, feedback } }),
      invalidatesTags: ['Mentor'],
    }),

    getMyProjects: builder.query({ query: () => '/mentors/projects', transformResponse: (res) => res.data, providesTags: ['Project'] }),
    reviewProject: builder.mutation({
      query: ({ projectId, ...body }) => ({ url: `/mentors/projects/${projectId}/reviews`, method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),
    getProjectReviews: builder.query({ query: (projectId) => `/mentors/projects/${projectId}/reviews`, transformResponse: (res) => res.data }),

    giveFeedback: builder.mutation({
      query: (body) => ({ url: '/mentors/feedback', method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    getMyGivenFeedback: builder.query({
      query: (params) => ({ url: '/mentors/feedback/mine', params }),
      transformResponse: (res) => res.data,
      providesTags: ['Mentor'],
    }),

    scheduleWebinar: builder.mutation({
      query: (body) => ({ url: '/mentors/webinars', method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    getMyWebinars: builder.query({ query: () => '/mentors/webinars/mine', transformResponse: (res) => res.data }),

    getMentorById: builder.query({
      query: (mentorId) => ({ url: `/mentors/${mentorId}` }),
      transformResponse: (res) => res.data,
      providesTags: ['Mentor'],
    }),
    bookSession: builder.mutation({
      query: (body) => ({ url: '/mentors/sessions/book', method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    getMentorReviews: builder.query({
      query: ({ mentorId, ...params }) => ({ url: `/mentors/${mentorId}/reviews`, params }),
      transformResponse: (res) => res.data,
      providesTags: ['Mentor'],
    }),
    createMentorReview: builder.mutation({
      query: ({ mentorId, ...body }) => ({ url: `/mentors/${mentorId}/reviews`, method: 'POST', body }),
      invalidatesTags: ['Mentor'],
    }),
    checkReviewEligibility: builder.query({
      query: (mentorId) => ({ url: `/mentors/${mentorId}/review-eligibility` }),
      transformResponse: (res) => res.data,
      providesTags: ['Mentor'],
    }),
    moderateReview: builder.mutation({
      query: ({ reviewId, ...body }) => ({
        url: `/mentors/reviews/${reviewId}/moderate`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Mentor'],
    }),
    getMentorAvailability: builder.query({
      query: ({ id, date }) => ({ url: `/mentors/${id}/availability`, params: date ? { date } : undefined }),
      transformResponse: (res) => res?.data,
      providesTags: ['Mentor'],
    }),
    updateMentorAvailability: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/mentors/${id}/availability`, method: 'PUT', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: ['Mentor'],
    }),
    rescheduleMentorSession: builder.mutation({
      query: ({ sessionId, ...body }) => ({ url: `/mentors/sessions/${sessionId}/reschedule`, method: 'PATCH', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: ['Mentor'],
    }),
    listMentorshipAssignments: builder.query({
      query: (params) => ({ url: '/mentors/assignments', params }),
      transformResponse: (res) => res?.data || [],
      providesTags: ['Mentor'],
    }),
    createMentorshipAssignment: builder.mutation({
      query: (body) => ({ url: '/mentors/assignments', method: 'POST', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: ['Mentor'],
    }),
    updateMentorshipAssignment: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/mentors/assignments/${id}`, method: 'PATCH', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: ['Mentor'],
    }),
    getMenteeProgress: builder.query({
      query: (menteeId) => `/mentors/mentees/${menteeId}/progress`,
      transformResponse: (res) => res?.data,
      providesTags: ['Mentor'],
    }),
    aiMatchMentors: builder.mutation({
      query: (body) => ({ url: '/ai/mentors/match', method: 'POST', body }),
      transformResponse: (res) => res?.data,
    }),
    aiSummarizeMentorSession: builder.mutation({
      query: (body) => ({ url: '/ai/mentors/session-summary', method: 'POST', body }),
      transformResponse: (res) => res?.data,
    }),
  }),
});

export const {
  useGetMentorMarketplaceQuery,
  useGetMyMentorProfileQuery,
  useSaveMyMentorProfileMutation,
  useGetMentorRequestsQuery,
  useRequestMentorMutation,
  useRespondToMentorRequestMutation,
  useGetDashboardSummaryQuery,
  useGetMyMenteesQuery,
  useGetMySessionsQuery,
  useScheduleSessionMutation,
  useCompleteSessionMutation,
  useCancelSessionMutation,
  useRateMentorSessionMutation,
  useGetMyProjectsQuery,
  useReviewProjectMutation,
  useGetProjectReviewsQuery,
  useGiveFeedbackMutation,
  useGetMyGivenFeedbackQuery,
  useScheduleWebinarMutation,
  useGetMyWebinarsQuery,
  useGetMentorByIdQuery,
  useBookSessionMutation,
  useGetMentorReviewsQuery,
  useCreateMentorReviewMutation,
  useCheckReviewEligibilityQuery,
  useModerateReviewMutation,
  useGetMentorAvailabilityQuery,
  useUpdateMentorAvailabilityMutation,
  useRescheduleMentorSessionMutation,
  useListMentorshipAssignmentsQuery,
  useCreateMentorshipAssignmentMutation,
  useUpdateMentorshipAssignmentMutation,
  useGetMenteeProgressQuery,
  useAiMatchMentorsMutation,
  useAiSummarizeMentorSessionMutation,
} = mentorApi;
