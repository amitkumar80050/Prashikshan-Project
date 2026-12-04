import { baseApi } from '../../app/api/baseApi';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSummary: builder.query({
      query: () => '/admin/summary',
      transformResponse: (response) => response.data,
      providesTags: ['AdminSummary'],
    }),

    // Users
    getUsers: builder.query({
      query: (params) => ({ url: '/admin/users', params }),
      transformResponse: (response) => ({
        items: response.data || [],
        meta: response.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
      }),
      providesTags: ['AdminUser'],
    }),
    updateUserStatus: builder.mutation({
      query: ({ userId, isActive, reason }) => ({
        url: `/admin/users/${userId}/status`,
        method: 'PATCH',
        body: { isActive, reason },
      }),
      invalidatesTags: ['AdminUser', 'AdminSummary', 'AuditLog'],
    }),
    updateUserRole: builder.mutation({
      query: ({ userId, role }) => ({
        url: `/admin/users/${userId}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['AdminUser', 'AdminSummary', 'AuditLog'],
    }),
    bulkUserAction: builder.mutation({
      query: (body) => ({
        url: '/admin/users/bulk',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AdminUser', 'AdminSummary', 'AuditLog'],
    }),

    // Verification Queues
    getPendingColleges: builder.query({
      query: () => '/admin/colleges/pending',
      transformResponse: (response) => response.data || [],
      providesTags: ['AdminCollege'],
    }),
    verifyCollege: builder.mutation({
      query: ({ collegeId, decision = 'approved' }) => ({
        url: `/admin/colleges/${collegeId}/verify`,
        method: 'PATCH',
        body: { decision },
      }),
      invalidatesTags: ['AdminCollege', 'AdminSummary', 'AuditLog'],
    }),

    getPendingCompanies: builder.query({
      query: () => '/admin/companies/pending',
      transformResponse: (response) => response.data || [],
      providesTags: ['AdminCompany'],
    }),
    verifyCompany: builder.mutation({
      query: ({ companyId, decision = 'approved' }) => ({
        url: `/admin/companies/${companyId}/verify`,
        method: 'PATCH',
        body: { decision },
      }),
      invalidatesTags: ['AdminCompany', 'AdminSummary', 'AuditLog'],
    }),

    getPendingMentors: builder.query({
      query: () => '/admin/mentors/pending',
      transformResponse: (response) => (response.data || []).map((m) => ({
        ...m,
        _id: m._id || m.id,
      })),
      providesTags: ['AdminMentor'],
    }),
    reviewMentor: builder.mutation({
      query: ({ userId, decision, reason }) => ({
        url: `/admin/mentors/${userId}/review`,
        method: 'PATCH',
        body: { decision, reason },
      }),
      invalidatesTags: ['AdminMentor', 'AdminSummary', 'AuditLog'],
    }),

    getPendingTrainers: builder.query({
      query: () => '/admin/trainers/pending',
      transformResponse: (response) => response.data || [],
      providesTags: ['AdminTrainer'],
    }),
    verifyTrainer: builder.mutation({
      query: ({ trainerId, decision = 'approved' }) => ({
        url: `/admin/trainers/${trainerId}/verify`,
        method: 'PATCH',
        body: { decision },
      }),
      invalidatesTags: ['AdminTrainer', 'AdminSummary', 'AuditLog'],
    }),

    // Roles & RBAC Matrix
    getRolesAndPermissions: builder.query({
      query: () => '/admin/roles',
      transformResponse: (response) => response.data || { roles: [], permissions: [] },
      providesTags: ['AdminRoles'],
    }),
    updateRolePermissions: builder.mutation({
      query: ({ role, permissions }) => ({
        url: `/admin/roles/${role}`,
        method: 'PATCH',
        body: { permissions },
      }),
      invalidatesTags: ['AdminRoles', 'AuditLog'],
    }),

    // Complaints & Reports
    getComplaints: builder.query({
      query: (params) => ({ url: '/admin/complaints', params }),
      transformResponse: (response) => ({
        items: response.data || [],
        forumReports: response.forumReports || [],
        meta: response.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
      }),
      providesTags: ['AdminComplaint'],
    }),
    resolveComplaint: builder.mutation({
      query: ({ id, status, resolutionNote }) => ({
        url: `/admin/complaints/${id}/resolve`,
        method: 'PATCH',
        body: { status, resolutionNote },
      }),
      invalidatesTags: ['AdminComplaint', 'AuditLog', 'AdminSummary'],
    }),

    // Audit Logs
    getAuditLogs: builder.query({
      query: (params) => ({ url: '/admin/audit-logs', params }),
      transformResponse: (response) => ({
        items: response.data || [],
        meta: response.meta,
      }),
      providesTags: ['AuditLog'],
    }),

    // Announcements
    getAnnouncements: builder.query({
      query: (params) => ({ url: '/admin/announcements', params }),
      transformResponse: (response) => response.data || [],
      providesTags: ['Announcement'],
    }),
    createAnnouncement: builder.mutation({
      query: (body) => ({ url: '/admin/announcements', method: 'POST', body }),
      invalidatesTags: ['Announcement', 'AuditLog'],
    }),
    updateAnnouncement: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/announcements/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Announcement', 'AuditLog'],
    }),
    deactivateAnnouncement: builder.mutation({
      query: (announcementId) => ({ url: `/admin/announcements/${announcementId}`, method: 'DELETE' }),
      invalidatesTags: ['Announcement', 'AuditLog'],
    }),
    deleteAnnouncement: builder.mutation({
      query: (announcementId) => ({ url: `/admin/announcements/${announcementId}`, method: 'DELETE' }),
      invalidatesTags: ['Announcement', 'AuditLog'],
    }),

    // Settings
    getSettings: builder.query({
      query: () => '/admin/settings',
      transformResponse: (response) => {
        const raw = response.data || [];
        const obj = {};
        raw.forEach((s) => {
          obj[s.key] = s.value;
        });
        return obj;
      },
      providesTags: ['PlatformSetting'],
    }),
    updateSetting: builder.mutation({
      query: (body) => ({ url: '/admin/settings', method: 'PATCH', body }),
      invalidatesTags: ['PlatformSetting', 'AuditLog'],
    }),

    listAnnouncements: builder.query({
      query: () => '/content/announcements',
      transformResponse: (response) => response.data || [],
      providesTags: ['Announcement'],
    }),
    getContentCatalog: builder.query({
      query: (params) => ({ url: '/admin/content', params }),
      transformResponse: (res) => res?.data || [],
      providesTags: ['AdminSummary'],
    }),
    moderateContentItem: builder.mutation({
      query: ({ type, id, ...body }) => ({ url: `/admin/content/${type}/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['AdminSummary', 'AuditLog'],
    }),
    getAdminPlatformReports: builder.query({
      query: () => '/admin/reports',
      transformResponse: (res) => res?.data,
    }),
    getAiTriageSummary: builder.mutation({
      query: () => ({ url: '/admin/ai/triage-summary', method: 'POST' }),
      transformResponse: (res) => res?.data,
    }),
  }),
});

export const {
  useGetSummaryQuery,
  useGetUsersQuery,
  useUpdateUserStatusMutation,
  useUpdateUserRoleMutation,
  useBulkUserActionMutation,
  useGetPendingCollegesQuery,
  useVerifyCollegeMutation,
  useGetPendingCompaniesQuery,
  useVerifyCompanyMutation,
  useGetPendingMentorsQuery,
  useReviewMentorMutation,
  useGetPendingTrainersQuery,
  useVerifyTrainerMutation,
  useGetRolesAndPermissionsQuery,
  useUpdateRolePermissionsMutation,
  useGetComplaintsQuery,
  useResolveComplaintMutation,
  useGetAuditLogsQuery,
  useGetAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useUpdateAnnouncementMutation,
  useDeactivateAnnouncementMutation,
  useDeleteAnnouncementMutation,
  useGetSettingsQuery,
  useUpdateSettingMutation,
  useListAnnouncementsQuery,
  useGetContentCatalogQuery,
  useModerateContentItemMutation,
  useGetAdminPlatformReportsQuery,
  useGetAiTriageSummaryMutation,
} = adminApi;
