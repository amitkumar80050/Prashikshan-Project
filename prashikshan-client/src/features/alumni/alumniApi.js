import { baseApi } from '../../app/api/baseApi';

export const alumniApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAlumniDirectory: builder.query({
      query: (params = {}) => ({
        url: '/alumni/directory',
        params,
      }),
      providesTags: (result) =>
        result?.profiles
          ? [
              ...result.profiles.map(({ _id }) => ({ type: 'AlumniProfile', id: _id })),
              { type: 'AlumniProfile', id: 'LIST' },
            ]
          : [{ type: 'AlumniProfile', id: 'LIST' }],
    }),

    getAlumniProfileById: builder.query({
      query: (id) => `/alumni/profiles/${id}`,
      providesTags: (result, error, id) => [
        { type: 'AlumniProfile', id },
        { type: 'AlumniConnection', id: `CONN_${id}` },
      ],
    }),

    getMyAlumniProfile: builder.query({
      query: () => '/alumni/me',
      providesTags: [{ type: 'AlumniProfile', id: 'ME' }],
    }),

    updateMyAlumniProfile: builder.mutation({
      query: (body) => ({
        url: '/alumni/me',
        method: 'PUT',
        body,
      }),
      invalidatesTags: [
        { type: 'AlumniProfile', id: 'ME' },
        { type: 'AlumniProfile', id: 'LIST' },
      ],
    }),

    // Connections
    sendConnectionRequest: builder.mutation({
      query: (body) => ({
        url: '/alumni/connections',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'AlumniConnection', id: 'LIST' },
        { type: 'AlumniProfile', id: 'LIST' },
      ],
    }),

    getMyConnections: builder.query({
      query: (status = 'all') => ({
        url: '/alumni/connections',
        params: { status },
      }),
      providesTags: [{ type: 'AlumniConnection', id: 'LIST' }],
    }),

    respondConnectionRequest: builder.mutation({
      query: ({ id, action }) => ({
        url: `/alumni/connections/${id}`,
        method: 'PATCH',
        body: { action },
      }),
      invalidatesTags: [
        { type: 'AlumniConnection', id: 'LIST' },
        { type: 'AlumniProfile', id: 'LIST' },
      ],
    }),

    removeConnection: builder.mutation({
      query: (id) => ({
        url: `/alumni/connections/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'AlumniConnection', id: 'LIST' },
        { type: 'AlumniProfile', id: 'LIST' },
      ],
    }),

    // Job Referrals
    getAlumniReferrals: builder.query({
      query: (params = {}) => ({
        url: '/alumni/referrals',
        params,
      }),
      providesTags: (result) =>
        result?.referrals
          ? [
              ...result.referrals.map(({ _id }) => ({ type: 'AlumniReferral', id: _id })),
              { type: 'AlumniReferral', id: 'LIST' },
            ]
          : [{ type: 'AlumniReferral', id: 'LIST' }],
    }),

    createReferralPosting: builder.mutation({
      query: (body) => ({
        url: '/alumni/referrals',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'AlumniReferral', id: 'LIST' }],
    }),

    applyForReferral: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/alumni/referrals/${id}/apply`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'AlumniReferral', id },
        { type: 'AlumniReferral', id: 'MY_REQUESTS' },
      ],
    }),

    getReferralApplicants: builder.query({
      query: (id) => `/alumni/referrals/${id}/applicants`,
      providesTags: (result, error, id) => [{ type: 'AlumniReferral', id: `APPLICANTS_${id}` }],
    }),

    updateReferralApplicantStatus: builder.mutation({
      query: ({ requestId, ...body }) => ({
        url: `/alumni/referrals/requests/${requestId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [{ type: 'AlumniReferral', id: 'LIST' }],
    }),

    getMyReferralRequests: builder.query({
      query: () => '/alumni/referrals/my-requests',
      providesTags: [{ type: 'AlumniReferral', id: 'MY_REQUESTS' }],
    }),

    getMyReferralPostings: builder.query({
      query: () => '/alumni/referrals/my-postings',
      providesTags: [{ type: 'AlumniReferral', id: 'MY_POSTINGS' }],
    }),

    // Success Stories
    getAlumniStories: builder.query({
      query: (params = {}) => ({
        url: '/alumni/stories',
        params,
      }),
      providesTags: (result) =>
        result?.stories
          ? [
              ...result.stories.map(({ _id }) => ({ type: 'AlumniStory', id: _id })),
              { type: 'AlumniStory', id: 'LIST' },
            ]
          : [{ type: 'AlumniStory', id: 'LIST' }],
    }),

    createAlumniStory: builder.mutation({
      query: (body) => ({
        url: '/alumni/stories',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'AlumniStory', id: 'LIST' }],
    }),

    toggleStoryLike: builder.mutation({
      query: (id) => ({
        url: `/alumni/stories/${id}/like`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'AlumniStory', id }],
    }),
  }),
});

export const {
  useGetAlumniDirectoryQuery,
  useGetAlumniProfileByIdQuery,
  useGetMyAlumniProfileQuery,
  useUpdateMyAlumniProfileMutation,
  useSendConnectionRequestMutation,
  useGetMyConnectionsQuery,
  useRespondConnectionRequestMutation,
  useRemoveConnectionMutation,
  useGetAlumniReferralsQuery,
  useCreateReferralPostingMutation,
  useApplyForReferralMutation,
  useGetReferralApplicantsQuery,
  useUpdateReferralApplicantStatusMutation,
  useGetMyReferralRequestsQuery,
  useGetMyReferralPostingsQuery,
  useGetAlumniStoriesQuery,
  useCreateAlumniStoryMutation,
  useToggleStoryLikeMutation,
} = alumniApi;
