import { baseApi } from '../../app/api/baseApi';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSummary: builder.query({
      query: () => '/admin/summary',
      transformResponse: (response) => response.data,
    }),

    getUsers: builder.query({
      query: (params) => ({ url: '/admin/users', params }),
      providesTags: ['AdminUser'],
    }),
    updateUserStatus: builder.mutation({
      query: ({ userId, isActive }) => ({ url: `/admin/users/${userId}/status`, method: 'PATCH', body: { isActive } }),
      invalidatesTags: ['AdminUser'],
    }),
    updateUserRole: builder.mutation({
      query: ({ userId, role }) => ({ url: `/admin/users/${userId}/role`, method: 'PATCH', body: { role } }),
      invalidatesTags: ['AdminUser'],
    }),

    getPendingColleges: builder.query({
      query: () => ({ url: '/colleges', params: { isVerified: false } }),
      transformResponse: (response) => response.data || [],
      providesTags: ['College'],
    }),
    verifyCollege: builder.mutation({
      query: ({ collegeId, verificationStatus }) => ({
        url: `/admin/colleges/${collegeId}/verify`,
        method: 'PATCH',
        body: { verificationStatus },
      }),
      invalidatesTags: ['College'],
    }),

    getPendingCompanies: builder.query({
      query: () => '/admin/companies/pending',
      transformResponse: (response) => response.data || [],
      providesTags: ['Company'],
    }),
    verifyCompany: builder.mutation({
      query: ({ companyId, verificationStatus }) => ({
        url: `/admin/companies/${companyId}/verify`,
        method: 'PATCH',
        body: { verificationStatus },
      }),
      invalidatesTags: ['Company'],
    }),

    getPendingMentors: builder.query({
      query: () => '/admin/mentors/pending',
      transformResponse: (response) => response.data || [],
      providesTags: ['Mentor'],
    }),
    approveMentor: builder.mutation({
      query: (userId) => ({ url: `/admin/mentors/${userId}/review`, method: 'PATCH', body: { decision: 'approved' } }),
      invalidatesTags: ['Mentor'],
    }),

    getAuditLogs: builder.query({
      query: (params) => ({ url: '/admin/audit-logs', params }),
      transformResponse: (response) => ({ items: response.data || [], meta: response.meta }),
      providesTags: ['AuditLog'],
    }),

    getAnnouncements: builder.query({
      query: () => '/admin/announcements',
      transformResponse: (response) => response.data || [],
      providesTags: ['Announcement'],
    }),
    createAnnouncement: builder.mutation({
      query: (body) => ({ url: '/admin/announcements', method: 'POST', body }),
      invalidatesTags: ['Announcement'],
    }),
    deactivateAnnouncement: builder.mutation({
      query: (announcementId) => ({ url: `/admin/announcements/${announcementId}`, method: 'DELETE' }),
      invalidatesTags: ['Announcement'],
    }),

    getSettings: builder.query({
      query: () => '/admin/settings',
      transformResponse: (response) => response.data || [],
      providesTags: ['PlatformSetting'],
    }),
    updateSetting: builder.mutation({
      query: (body) => ({ url: '/admin/settings', method: 'PATCH', body }),
      invalidatesTags: ['PlatformSetting'],
        }),
    listAnnouncements: builder.query({
      query: () => '/content/announcements',
      transformResponse: (response) => response.data || [],
      providesTags: ['Announcement'],
    }),
  }),
});

export const {
  useGetSummaryQuery,
  useGetUsersQuery,
  useUpdateUserStatusMutation,
  useUpdateUserRoleMutation,
  useGetPendingCollegesQuery,
  useVerifyCollegeMutation,
  useGetPendingCompaniesQuery,
  useVerifyCompanyMutation,
  useGetPendingMentorsQuery,
  useApproveMentorMutation,
  useGetAuditLogsQuery,
  useGetAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useDeactivateAnnouncementMutation,
  useGetSettingsQuery,
  useUpdateSettingMutation,
  useListAnnouncementsQuery,
} = adminApi;

