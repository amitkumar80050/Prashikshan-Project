import { baseApi } from '../../app/api/baseApi';
import useAuth from '../../hooks/useAuth';

export const companyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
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
  }),
});

export const {
  useGetCompanyQuery,
  useUpdateCompanyProfileMutation,
  useListRecruitersQuery,
  useInviteRecruiterMutation,
  useRemoveRecruiterMutation,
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