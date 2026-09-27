import { baseApi } from '../../app/api/baseApi';

export const collegeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCollege: builder.query({
      query: (id) => `/colleges/${id}`,
      providesTags: ['College'],
    }),
    updateCollege: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/colleges/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['College'],
    }),
    getCollegeDashboard: builder.query({
      query: (id) => `/colleges/${id}/dashboard`,
      providesTags: ['CollegeDashboard'],
    }),
    getPlacementReport: builder.query({
      query: (id) => `/colleges/${id}/reports/placement`,
    }),

    // Departments
    addDepartment: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/colleges/${id}/departments`, method: 'POST', body }),
      invalidatesTags: ['College'],
    }),
    updateDepartment: builder.mutation({
      query: ({ id, deptId, ...body }) => ({ url: `/colleges/${id}/departments/${deptId}`, method: 'PATCH', body }),
      invalidatesTags: ['College'],
    }),
    removeDepartment: builder.mutation({
      query: ({ id, deptId }) => ({ url: `/colleges/${id}/departments/${deptId}`, method: 'DELETE' }),
      invalidatesTags: ['College'],
    }),

    // Faculty
    listFaculty: builder.query({
      query: ({ id, ...params }) => ({ url: `/colleges/${id}/faculty`, method: 'GET', params }),
      providesTags: ['Faculty'],
    }),
    inviteFaculty: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/colleges/${id}/faculty`, method: 'POST', body }),
      invalidatesTags: ['Faculty'],
    }),
    removeFaculty: builder.mutation({
      query: ({ id, userId }) => ({ url: `/colleges/${id}/faculty/${userId}`, method: 'DELETE' }),
      invalidatesTags: ['Faculty'],
    }),

    // Attendance
    markAttendance: builder.mutation({
      query: ({ id, entries }) => ({ url: `/colleges/${id}/attendance`, method: 'POST', body: { entries } }),
      invalidatesTags: ['CollegeAttendance'],
    }),
    getAttendanceSummary: builder.query({
      query: ({ id, ...params }) => ({ url: `/colleges/${id}/attendance`, method: 'GET', params }),
      providesTags: ['CollegeAttendance'],
    }),

    // Notices
    createNotice: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/colleges/${id}/notices`, method: 'POST', body }),
      invalidatesTags: ['Notices'],
    }),
    listNotices: builder.query({
      query: (id) => `/colleges/${id}/notices`,
      providesTags: ['Notices'],
    }),
    deleteNotice: builder.mutation({
      query: ({ id, noticeId }) => ({ url: `/colleges/${id}/notices/${noticeId}`, method: 'DELETE' }),
      invalidatesTags: ['Notices'],
    }),
  }),
});

export const {
  useGetCollegeQuery,
  useUpdateCollegeMutation,
  useGetCollegeDashboardQuery,
  useGetPlacementReportQuery,
  useAddDepartmentMutation,
  useUpdateDepartmentMutation,
  useRemoveDepartmentMutation,
  useListFacultyQuery,
  useInviteFacultyMutation,
  useRemoveFacultyMutation,
  useMarkAttendanceMutation,
  useGetAttendanceSummaryQuery,
  useCreateNoticeMutation,
  useListNoticesQuery,
  useDeleteNoticeMutation,
} = collegeApi;