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
      query: (params) => ({ url: '/analytics/student/performance', params }),
      transformResponse: (response) => response.data,
    }),
    getCompanyAnalytics: builder.query({
      query: (params) => ({ url: '/analytics/company', params }),
      transformResponse: (response) => response.data,
    }),
    getCollegeAnalytics: builder.query({
      query: (params) => ({ url: '/analytics/college', params }),
      transformResponse: (response) => response.data,
    }),
    getTrainerAnalytics: builder.query({
      query: (params) => ({ url: '/analytics/trainer', params }),
      transformResponse: (response) => response.data,
    }),
    getAiReports: builder.query({
      query: (params) => ({ url: '/analytics/ai-reports', params }),
      transformResponse: (response) => response.data,
    }),
    getAdminReports: builder.query({
      query: (params) => ({ url: '/analytics/admin-reports', params }),
      transformResponse: (response) => response.data,
    }),
  }),
});

export const {
  useGetPlacementAnalyticsQuery,
  useGetInternshipAnalyticsQuery,
  useGetStudentPerformanceQuery,
  useGetCompanyAnalyticsQuery,
  useGetCollegeAnalyticsQuery,
  useGetTrainerAnalyticsQuery,
  useGetAiReportsQuery,
  useGetAdminReportsQuery,
} = analyticsApi;