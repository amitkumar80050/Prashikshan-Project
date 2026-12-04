import { baseApi } from '../../app/api/baseApi';

export const internshipsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listInternships: builder.query({
      query: (params) => ({ url: '/internships', method: 'GET', params }),
      providesTags: ['Internships'],
    }),
    getInternship: builder.query({
      query: (id) => `/internships/${id}`,
      providesTags: (r, e, id) => [{ type: 'Internships', id }],
    }),
    createInternship: builder.mutation({
      query: (body) => ({ url: '/internships', method: 'POST', body }),
      invalidatesTags: ['Internships'],
    }),
    updateInternship: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/internships/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Internships'],
    }),
    publishInternship: builder.mutation({
      query: (id) => ({ url: `/internships/${id}/publish`, method: 'PATCH' }),
      invalidatesTags: ['Internships'],
    }),
    closeInternship: builder.mutation({
      query: (id) => ({ url: `/internships/${id}/close`, method: 'PATCH' }),
      invalidatesTags: ['Internships'],
    }),
    deleteInternship: builder.mutation({
      query: (id) => ({ url: `/internships/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Internships'],
    }),
    getCompanyAnalytics: builder.query({
      query: () => '/internships/analytics/company',
      transformResponse: (response) => response.data,
    }),

    applyToInternship: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/internships/${id}/apply`, method: 'POST', body }),
      invalidatesTags: ['MyApplications', 'Internships'],
    }),
    listMyApplications: builder.query({
      query: () => '/internships/applications/me',
      providesTags: ['MyApplications'],
    }),
    withdrawApplication: builder.mutation({
      query: (applicationId) => ({ url: `/internships/applications/${applicationId}/withdraw`, method: 'PATCH' }),
      invalidatesTags: ['MyApplications'],
    }),
    listApplicationsForPosting: builder.query({
      query: ({ id, ...params }) => ({ url: `/internships/${id}/applications`, method: 'GET', params }),
      providesTags: ['PostingApplications'],
    }),
    updateApplicationStatus: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/status`, method: 'PATCH', body }),
      invalidatesTags: ['PostingApplications'],
    }),
    assignMentor: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/mentor`, method: 'PATCH', body }),
      invalidatesTags: ['PostingApplications'],
    }),

    submitDailyLog: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/logs`, method: 'POST', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'DailyLogs', id: applicationId }],
    }),
    listDailyLogs: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/logs`,
      providesTags: (r, e, applicationId) => [{ type: 'DailyLogs', id: applicationId }],
    }),
    reviewDailyLog: builder.mutation({
      query: ({ logId, applicationId, ...body }) => ({ url: `/internships/logs/${logId}/review`, method: 'PATCH', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'DailyLogs', id: applicationId }],
    }),

    submitWeeklyReport: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/reports`, method: 'POST', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'WeeklyReports', id: applicationId }],
    }),
    listWeeklyReports: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/reports`,
      providesTags: (r, e, applicationId) => [{ type: 'WeeklyReports', id: applicationId }],
    }),
    reviewWeeklyReport: builder.mutation({
      query: ({ reportId, applicationId, ...body }) => ({ url: `/internships/reports/${reportId}/review`, method: 'PATCH', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'WeeklyReports', id: applicationId }],
    }),

    getAttendanceSummary: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/attendance`,
      providesTags: (r, e, applicationId) => [{ type: 'Attendance', id: applicationId }],
    }),
    markAttendance: builder.mutation({
      query: ({ applicationId, entries }) => ({ url: `/internships/applications/${applicationId}/attendance`, method: 'POST', body: { entries } }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'Attendance', id: applicationId }],
    }),

    issueOffer: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/offer`, method: 'POST', body }),
      invalidatesTags: ['PostingApplications'],
    }),
    getOffer: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/offer`,
      providesTags: (r, e, applicationId) => [{ type: 'Offer', id: applicationId }],
    }),
    respondToOffer: builder.mutation({
      query: ({ applicationId, decision }) => ({ url: `/internships/applications/${applicationId}/offer/respond`, method: 'PATCH', body: { decision } }),
      invalidatesTags: ['MyApplications', 'PostingApplications'],
    }),

    submitMentorEvaluation: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/evaluation`, method: 'POST', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'Evaluation', id: applicationId }],
    }),
    getEvaluation: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/evaluation`,
      providesTags: (r, e, applicationId) => [{ type: 'Evaluation', id: applicationId }],
    }),

    getTimeline: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/timeline`,
    }),

    listSavedInternships: builder.query({
      query: () => '/students/me/saved-internships',
      providesTags: ['SavedInternships'],
    }),
    saveInternship: builder.mutation({
      query: (internshipId) => ({ url: `/students/me/saved-internships/${internshipId}`, method: 'POST' }),
      invalidatesTags: ['SavedInternships'],
    }),
    unsaveInternship: builder.mutation({
      query: (internshipId) => ({ url: `/students/me/saved-internships/${internshipId}`, method: 'DELETE' }),
      invalidatesTags: ['SavedInternships'],
    }),

    listTrackingTasks: builder.query({
      query: (applicationId) => `/internships/applications/${applicationId}/tasks`,
      providesTags: (r, e, applicationId) => [{ type: 'TrackingTasks', id: applicationId }],
    }),
    addTrackingTask: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/tasks`, method: 'POST', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'TrackingTasks', id: applicationId }],
    }),
    updateTrackingTask: builder.mutation({
      query: ({ applicationId, taskId, ...body }) => ({ url: `/internships/applications/${applicationId}/tasks/${taskId}`, method: 'PATCH', body }),
      invalidatesTags: (r, e, { applicationId }) => [{ type: 'TrackingTasks', id: applicationId }],
    }),

    submitCompanyFeedback: builder.mutation({
      query: ({ applicationId, ...body }) => ({ url: `/internships/applications/${applicationId}/feedback`, method: 'POST', body }),
      invalidatesTags: ['PostingApplications'],
    }),
    completeInternship: builder.mutation({
      query: (applicationId) => ({ url: `/internships/applications/${applicationId}/complete`, method: 'POST' }),
      invalidatesTags: ['PostingApplications', 'MyApplications'],
    }),
  }),
});

export const {
  useListInternshipsQuery,
  useGetInternshipQuery,
  useCreateInternshipMutation,
  useUpdateInternshipMutation,
  usePublishInternshipMutation,
  useCloseInternshipMutation,
  useDeleteInternshipMutation,
  useGetCompanyAnalyticsQuery,
  useApplyToInternshipMutation,
  useListMyApplicationsQuery,
  useWithdrawApplicationMutation,
  useListApplicationsForPostingQuery,
  useUpdateApplicationStatusMutation,
  useAssignMentorMutation,
  useSubmitDailyLogMutation,
  useListDailyLogsQuery,
  useReviewDailyLogMutation,
  useSubmitWeeklyReportMutation,
  useListWeeklyReportsQuery,
  useReviewWeeklyReportMutation,
  useGetAttendanceSummaryQuery,
  useIssueOfferMutation,
  useGetOfferQuery,
  useRespondToOfferMutation,
  useSubmitMentorEvaluationMutation,
  useGetEvaluationQuery,
  useGetTimelineQuery,
  useListSavedInternshipsQuery,
  useSaveInternshipMutation,
  useUnsaveInternshipMutation,
  useListTrackingTasksQuery,
  useAddTrackingTaskMutation,
  useUpdateTrackingTaskMutation,
  useMarkAttendanceMutation,
  useSubmitCompanyFeedbackMutation,
  useCompleteInternshipMutation,
} = internshipsApi;
