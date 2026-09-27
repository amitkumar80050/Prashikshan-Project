import { baseApi } from '../../app/api/baseApi';

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlacementAnalytics: builder.query({
      query: (params) => ({ url: '/analytics/placements', params }),
      transformResponse: (response) => response.data,
    }),
    getInternshipAnalytics: builder.query({
      query: (params) => ({ url: '/analytics/internships', params }),
      transformResponse: (response) => response.data,
    }),
    getStudentPerformance: builder.query({
      query: () => '/analytics/student/performance',
      transformResponse: (response) => response.data,
    }),
    getCompanyAnalytics: builder.query({
      query: () => '/analytics/company',
      transformResponse: (response) => response.data,
    }),
    getAiReports: builder.query({
      query: (params) => ({ url: '/analytics/ai-reports', params }),
      transformResponse: (response) => response.data,
    }),
    getAdminReports: builder.query({
      query: () => '/analytics/admin-reports',
      transformResponse: (response) => response.data,
    }),
  }),
});

export const {
  useGetPlacementAnalyticsQuery,
  useGetInternshipAnalyticsQuery,
  useGetStudentPerformanceQuery,
  useGetCompanyAnalyticsQuery,
  useGetAiReportsQuery,
  useGetAdminReportsQuery,
} = analyticsApi;