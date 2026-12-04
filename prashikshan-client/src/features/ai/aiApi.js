import { baseApi } from '../../app/api/baseApi';

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    analyzeResume: builder.mutation({
      query: (body) => ({ url: '/ai/resume/analyze', method: 'POST', body }),
      invalidatesTags: ['AiResumeHistory'],
    }),
    getResumeAnalysisHistory: builder.query({
      query: () => '/ai/resume/history',
      providesTags: ['AiResumeHistory'],
    }),
    deleteResumeAnalysis: builder.mutation({
      query: (id) => ({ url: `/ai/resume/history/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AiResumeHistory'],
    }),
    skillGap: builder.mutation({
      query: (body) => ({ url: '/ai/skill-gap/analyze', method: 'POST', body }),
    }),
    getSkillGapRoadmap: builder.query({
      query: () => '/ai/skill-gap/roadmap',
    }),
    careerGuidance: builder.mutation({
      query: (body) => ({ url: '/ai/career-guidance', method: 'POST', body }),
    }),

    startInterview: builder.mutation({
      query: (body) => ({ url: '/ai/interview/start', method: 'POST', body }),
      invalidatesTags: ['InterviewSession'],
    }),
    answerInterview: builder.mutation({
      query: ({ sessionId, answer }) => ({ url: `/ai/interview/${sessionId}/answer`, method: 'POST', body: { answer } }),
      invalidatesTags: ['InterviewSession'],
    }),
    getInterviewSession: builder.query({
      query: (sessionId) => `/ai/interview/${sessionId}`,
      providesTags: ['InterviewSession'],
    }),

    getRecommendedInternships: builder.query({
      query: (params) => ({ url: '/ai/recommendations/internships', params }),
    }),
    getRecommendedJobs: builder.query({
      query: (params) => ({ url: '/ai/recommendations/jobs', params }),
    }),
    getRecommendedMentors: builder.query({
      query: (params) => ({ url: '/ai/recommendations/mentors', params }),
    }),
    getRecommendedProjects: builder.query({
      query: (params) => ({ url: '/ai/recommendations/projects', params }),
    }),

    sendChatMessage: builder.mutation({
      query: (payload) => ({
        url: '/ai/chat',
        method: 'POST',
        body: typeof payload === 'string' ? { message: payload } : payload,
      }),
      invalidatesTags: ['AiChat'],
    }),
    sendChatFeedback: builder.mutation({
      query: (body) => ({ url: '/ai/chat/feedback', method: 'POST', body }),
    }),
    matchInternshipFit: builder.mutation({
      query: (internshipId) => ({ url: '/ai/internships/match', method: 'POST', body: { internshipId } }),
    }),
    summarizeWeeklyLogs: builder.mutation({
      query: (body) => ({ url: '/ai/tracking/summarize-week', method: 'POST', body }),
    }),
    getChatHistory: builder.query({
      query: () => '/ai/chat/history',
      providesTags: ['AiChat'],
    }),
  }),
});

export const {
  useAnalyzeResumeMutation,
  useGetResumeAnalysisHistoryQuery,
  useDeleteResumeAnalysisMutation,
  useSkillGapMutation,
  useGetSkillGapRoadmapQuery,
  useCareerGuidanceMutation,
  useStartInterviewMutation,
  useAnswerInterviewMutation,
  useGetInterviewSessionQuery,
  useGetRecommendedInternshipsQuery,
  useGetRecommendedJobsQuery,
  useGetRecommendedMentorsQuery,
  useGetRecommendedProjectsQuery,
  useSendChatMessageMutation,
  useSendChatFeedbackMutation,
  useGetChatHistoryQuery,
  useMatchInternshipFitMutation,
  useSummarizeWeeklyLogsMutation,
} = aiApi;