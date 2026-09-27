import { baseApi } from '../../app/api/baseApi';

export const candidateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchCandidates: builder.query({
      query: (params) => ({ url: '/candidates/search', params }),
      transformResponse: (res) => res.data,
      providesTags: ['Application'],
    }),
    getApplicants: builder.query({
      query: ({ refType, refId }) => `/candidates/applicants/${refType}/${refId}`,
      transformResponse: (res) => res.data,
      providesTags: ['Application'],
    }),
    updateApplicantStatus: builder.mutation({
      query: ({ applicationId, status }) => ({
        url: `/candidates/applications/${applicationId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Application'],
    }),
  }),
});

export const {
  useSearchCandidatesQuery,
  useLazySearchCandidatesQuery,
  useGetApplicantsQuery,
  useUpdateApplicantStatusMutation,
} = candidateApi;