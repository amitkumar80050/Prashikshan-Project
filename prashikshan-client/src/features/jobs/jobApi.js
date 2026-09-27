import { baseApi } from '../../app/api/baseApi';

export const jobApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // --- Job postings ---
    getJobs: builder.query({
      query: (params) => ({ url: '/jobs', params }),
      providesTags: ['Job'],
    }),
    getJob: builder.query({
      query: (jobId) => `/jobs/${jobId}`,
      providesTags: ['Job'],
    }),
    createJob: builder.mutation({
      query: (body) => ({ url: '/jobs', method: 'POST', body }),
      invalidatesTags: ['Job'],
    }),
    updateJob: builder.mutation({
      query: ({ jobId, ...body }) => ({ url: `/jobs/${jobId}`, method: 'PATCH', body }),
      invalidatesTags: ['Job'],
    }),
    deleteJob: builder.mutation({
      query: (jobId) => ({ url: `/jobs/${jobId}`, method: 'DELETE' }),
      invalidatesTags: ['Job'],
    }),
    getPlacementStats: builder.query({
      query: () => '/jobs/placement-stats',
    }),

    // --- Applications ---
    applyToJob: builder.mutation({
      query: ({ jobId, ...body }) => ({ url: `/jobs/${jobId}/apply`, method: 'POST', body }),
      invalidatesTags: ['Application'],
    }),
    getApplicationsForJob: builder.query({
      query: ({ jobId, ...params }) => ({ url: `/jobs/${jobId}/applications`, params }),
      providesTags: ['Application'],
    }),
    rankApplications: builder.mutation({
      query: (jobId) => ({ url: `/jobs/${jobId}/applications/rank`, method: 'GET' }),
      invalidatesTags: ['Application'],
    }),
    updateApplicationStatus: builder.mutation({
      query: ({ applicationId, ...body }) => ({
        url: `/jobs/applications/${applicationId}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Application'],
    }),

    // --- Offers ---
    issueOffer: builder.mutation({
      query: ({ applicationId, ...body }) => ({
        url: `/jobs/applications/${applicationId}/offer`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Application'],
    }),
    respondToOffer: builder.mutation({
      query: ({ applicationId, response }) => ({
        url: `/jobs/applications/${applicationId}/offer/respond`,
        method: 'POST',
        body: { response },
      }),
      invalidatesTags: ['Application'],
    }),

    // --- Candidates (HR/recruiter search) ---
    searchCandidates: builder.query({
      query: (params) => ({ url: '/candidates', params }),
      providesTags: ['Student'],
    }),
    getCandidateProfile: builder.query({
      query: (studentId) => `/candidates/${studentId}`,
    }),
    getCandidateApplications: builder.query({
      query: (studentId) => `/candidates/${studentId}/applications`,
    }),

    // --- Interviews ---
    scheduleInterview: builder.mutation({
      query: (body) => ({ url: '/interviews', method: 'POST', body }),
      invalidatesTags: ['Interview'],
    }),
    getUpcomingInterviews: builder.query({
      query: () => '/interviews/upcoming',
      providesTags: ['Interview'],
    }),
    getInterviewsForTarget: builder.query({
      query: ({ targetType, targetId }) => `/interviews/${targetType}/${targetId}`,
      providesTags: ['Interview'],
    }),
    updateInterviewFeedback: builder.mutation({
      query: ({ interviewId, ...body }) => ({ url: `/interviews/${interviewId}/feedback`, method: 'PATCH', body }),
      invalidatesTags: ['Interview'],
    }),
    getMyJobApplications: builder.query({
    query: () => '/jobs/applications/mine',
    providesTags: ['Application'],
    }),
  }),
});

export const {
  useGetJobsQuery,
  useGetJobQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
  useGetPlacementStatsQuery,
  useApplyToJobMutation,
  useGetApplicationsForJobQuery,
  useRankApplicationsMutation,
  useUpdateApplicationStatusMutation,
  useIssueOfferMutation,
  useRespondToOfferMutation,
  useSearchCandidatesQuery,
  useGetCandidateProfileQuery,
  useGetCandidateApplicationsQuery,
  useScheduleInterviewMutation,
  useGetUpcomingInterviewsQuery,
  useGetInterviewsForTargetQuery,
  useUpdateInterviewFeedbackMutation,
} = jobApi;