import { baseApi } from '../../app/api/baseApi';
import useAuth from '../../hooks/useAuth';

export const companyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createCompany: builder.mutation({
      query: (body) => ({ url: '/companies', method: 'POST', body }),
      invalidatesTags: ['Company'],
    }),
    getCompany: builder.query({
      query: (id) => `/companies/${id}`,
      providesTags: ['Company'],
    }),
    updateCompanyProfile: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Company'],
    }),
    listRecruiters: builder.query({
      query: (id) => `/companies/${id}/recruiters`,
      providesTags: ['Recruiters'],
    }),
    inviteRecruiter: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/recruiters`, method: 'POST', body }),
      invalidatesTags: ['Recruiters'],
    }),
    removeRecruiter: builder.mutation({
      query: ({ id, userId }) => ({ url: `/companies/${id}/recruiters/${userId}`, method: 'DELETE' }),
      invalidatesTags: ['Recruiters'],
    }),
    listCompanyMentors: builder.query({
      query: (id) => `/companies/${id}/mentors`,
      providesTags: ['Mentors'],
    }),
    inviteCompanyMentor: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/mentors`, method: 'POST', body }),
      invalidatesTags: ['Mentors'],
    }),
    submitCompanyVerification: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/verify`, method: 'POST', body }),
      invalidatesTags: ['Company'],
    }),
    listCompanyTeam: builder.query({
      query: (id) => `/companies/${id}/team`,
      transformResponse: (res) => res?.data || [],
      providesTags: ['Recruiters'],
    }),
    inviteTeamMember: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/team`, method: 'POST', body }),
      invalidatesTags: ['Recruiters'],
    }),
    updateTeamMember: builder.mutation({
      query: ({ id, userId, ...body }) => ({ url: `/companies/${id}/team/${userId}`, method: 'PATCH', body }),
      invalidatesTags: ['Recruiters'],
    }),
    removeTeamMember: builder.mutation({
      query: ({ id, userId }) => ({ url: `/companies/${id}/team/${userId}`, method: 'DELETE' }),
      invalidatesTags: ['Recruiters'],
    }),
    listCompanyJobs: builder.query({
      query: (id) => `/companies/${id}/jobs`,
      transformResponse: (res) => res?.data || [],
      providesTags: ['Job'],
    }),
    createCompanyJob: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/jobs`, method: 'POST', body }),
      invalidatesTags: ['Job'],
    }),
    listCompanyProjects: builder.query({
      query: (id) => `/companies/${id}/projects`,
      transformResponse: (res) => res?.data || [],
      providesTags: ['Project'],
    }),
    createCompanyProject: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/projects`, method: 'POST', body }),
      invalidatesTags: ['Project'],
    }),
    listCompanyCandidates: builder.query({
      query: ({ id, ...params }) => ({ url: `/companies/${id}/candidates`, params }),
      transformResponse: (res) => res?.data || [],
      providesTags: ['Application'],
    }),
    updateCompanyCandidateStage: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/companies/${id}/candidates`, method: 'PATCH', body }),
      invalidatesTags: ['Application'],
    }),
    getCompanyScopedAnalytics: builder.query({
      query: (id) => `/companies/${id}/analytics`,
      transformResponse: (res) => res?.data,
    }),
    structureJobRequirements: builder.mutation({
      query: (body) => ({ url: '/ai/jobs/structure-requirements', method: 'POST', body }),
      transformResponse: (res) => res?.data,
    }),
  }),
});

export const {
  useCreateCompanyMutation,
  useGetCompanyQuery,
  useUpdateCompanyProfileMutation,
  useListRecruitersQuery,
  useInviteRecruiterMutation,
  useRemoveRecruiterMutation,
  useListCompanyMentorsQuery,
  useInviteCompanyMentorMutation,
  useSubmitCompanyVerificationMutation,
  useListCompanyTeamQuery,
  useInviteTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useRemoveTeamMemberMutation,
  useListCompanyJobsQuery,
  useCreateCompanyJobMutation,
  useListCompanyProjectsQuery,
  useCreateCompanyProjectMutation,
  useListCompanyCandidatesQuery,
  useUpdateCompanyCandidateStageMutation,
  useGetCompanyScopedAnalyticsQuery,
  useStructureJobRequirementsMutation,
} = companyApi;

/**
 * Convenience wrapper — resolves the signed-in company_hr/recruiter's
 * own company automatically instead of requiring the caller to look up
 * and pass `user.company` manually every time.
 */
export function useGetMyCompanyQuery(options) {
  const { user } = useAuth();
  return companyApi.endpoints.getCompany.useQuery(user?.company, {
    skip: !user?.company,
    ...options,
  });
}