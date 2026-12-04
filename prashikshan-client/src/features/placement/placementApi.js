import { baseApi } from '../../app/api/baseApi';

export const placementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listDrives: builder.query({
      query: (params) => ({ url: '/drives', params }),
      transformResponse: (res) => res?.data || [],
      providesTags: ['Drives'],
    }),
    createDrive: builder.mutation({
      query: (body) => ({ url: '/drives', method: 'POST', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: ['Drives'],
    }),
    getDriveById: builder.query({
      query: (id) => `/drives/${id}`,
      transformResponse: (res) => res?.data,
      providesTags: (r, e, id) => [{ type: 'Drives', id }],
    }),
    updateDrive: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/drives/${id}`, method: 'PUT', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => ['Drives', { type: 'Drives', id }],
    }),
    attachDriveCompany: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/drives/${id}/companies`, method: 'POST', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => ['Drives', { type: 'Drives', id }],
    }),
    evaluateEligibility: builder.mutation({
      query: ({ id, eligibilityRules }) => ({
        url: `/drives/${id}/eligibility/evaluate`,
        method: 'POST',
        body: { eligibilityRules },
      }),
      transformResponse: (res) => res?.data,
    }),
    overrideEligibility: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/drives/${id}/eligibility/override`,
        method: 'POST',
        body,
      }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => [{ type: 'Drives', id }],
    }),
    listDriveApplications: builder.query({
      query: ({ id, ...params }) => ({ url: `/drives/${id}/applications`, params }),
      transformResponse: (res) => res?.data || [],
      providesTags: (r, e, { id }) => [{ type: 'DriveApplications', id }],
    }),
    enrollDriveApplication: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/drives/${id}/applications`, method: 'POST', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => [{ type: 'DriveApplications', id }, { type: 'Drives', id }],
    }),
    shortlistDriveApplications: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/drives/${id}/shortlist`, method: 'PATCH', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => [{ type: 'DriveApplications', id }, { type: 'Drives', id }],
    }),
    listDriveInterviews: builder.query({
      query: (id) => `/drives/${id}/interviews`,
      transformResponse: (res) => res?.data || [],
      providesTags: (r, e, id) => [{ type: 'DriveInterviews', id }],
    }),
    scheduleDriveInterview: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/drives/${id}/interviews`, method: 'POST', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => [{ type: 'DriveInterviews', id }, { type: 'DriveApplications', id }],
    }),
    listDriveOffers: builder.query({
      query: (id) => `/drives/${id}/offers`,
      transformResponse: (res) => res?.data || [],
      providesTags: (r, e, id) => [{ type: 'DriveOffers', id }],
    }),
    releaseDriveOffer: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/drives/${id}/offers`, method: 'POST', body }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => [{ type: 'DriveOffers', id }, { type: 'DriveApplications', id }, { type: 'Drives', id }],
    }),
    respondDriveOffer: builder.mutation({
      query: ({ id, offerId, status }) => ({
        url: `/drives/${id}/offers/${offerId}`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (res) => res?.data,
      invalidatesTags: (r, e, { id }) => [{ type: 'DriveOffers', id }, { type: 'Drives', id }],
    }),
    getDriveStats: builder.query({
      query: (id) => `/drives/${id}/stats`,
      transformResponse: (res) => res?.data,
      providesTags: (r, e, id) => [{ type: 'Drives', id }],
    }),
    getPlacementReports: builder.query({
      query: (params) => ({ url: '/placement/reports', params }),
      transformResponse: (res) => res?.data,
    }),
    getDriveAiInsights: builder.mutation({
      query: (driveId) => ({ url: '/ai/placement/drive-insights', method: 'POST', body: { driveId } }),
      transformResponse: (res) => res?.data,
    }),
  }),
});

export const {
  useListDrivesQuery,
  useCreateDriveMutation,
  useGetDriveByIdQuery,
  useUpdateDriveMutation,
  useAttachDriveCompanyMutation,
  useEvaluateEligibilityMutation,
  useOverrideEligibilityMutation,
  useListDriveApplicationsQuery,
  useEnrollDriveApplicationMutation,
  useShortlistDriveApplicationsMutation,
  useListDriveInterviewsQuery,
  useScheduleDriveInterviewMutation,
  useListDriveOffersQuery,
  useReleaseDriveOfferMutation,
  useRespondDriveOfferMutation,
  useGetDriveStatsQuery,
  useGetPlacementReportsQuery,
  useGetDriveAiInsightsMutation,
} = placementApi;
