import { baseApi } from '../../app/api/baseApi';

export const jobApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getJobs: builder.query({
      query: (params) => ({ url: '/jobs', params }),
      providesTags: ['Job'],
    }),
    getJob: builder.query({
      query: (id) => `/jobs/${id}`,
      providesTags: (r, e, id) => [{ type: 'Job', id }],
    }),
    createJob: builder.mutation({
      query: (data) => ({ url: '/jobs', method: 'POST', body: data }),
      invalidatesTags: ['Job'],
    }),
    updateJob: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/jobs/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Job'],
    }),
    deleteJob: builder.mutation({
      query: (id) => ({ url: `/jobs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Job'],
    }),
    getPlacementStats: builder.query({
      query: () => '/jobs/placement-stats',
      providesTags: ['Job'],
    }),

    applyToJob: builder.mutation({
      query: ({ jobId, ...body }) => ({ url: `/jobs/${jobId}/apply`, method: 'POST', body }),
      invalidatesTags: ['JobApplication'],
    }),
    getMyJobApplications: builder.query({
      query: () => '/jobs/applications/mine',
      providesTags: ['JobApplication'],
    }),
    listJobApplications: builder.query({
      query: ({ jobId, ...params }) => ({ url: `/jobs/${jobId}/applications`, params }),
      providesTags: ['JobApplication'],
    }),
    rankApplications: builder.query({
      query: (jobId) => `/jobs/${jobId}/applications/rank`,
    }),
    updateJobApplicationStatus: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/jobs/applications/${applicationId}/status`, method: 'PATCH', body }),
      invalidatesTags: ['JobApplication'],
    }),
    issueJobOffer: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/jobs/applications/${applicationId}/offer`, method: 'POST', body }),
      invalidatesTags: ['JobApplication'],
    }),
    respondToJobOffer: builder.mutation({
      query: ({ applicationId, response }) => ({ url: `/jobs/applications/${applicationId}/offer/respond`, method: 'POST', body: { response } }),
      invalidatesTags: ['JobApplication'],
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
  useGetMyJobApplicationsQuery,
  useListJobApplicationsQuery,
  useRankApplicationsQuery,
  useUpdateJobApplicationStatusMutation,
  useIssueJobOfferMutation,
  useRespondToJobOfferMutation,
} = jobApi;
