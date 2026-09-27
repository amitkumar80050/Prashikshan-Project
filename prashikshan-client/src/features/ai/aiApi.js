import { baseApi } from '../../app/api/baseApi';

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    analyzeResume: builder.mutation({
      query: (body) => ({ url: '/ai/resume-analyzer', method: 'POST', body }),
    }),
    skillGap: builder.mutation({
      query: (body) => ({ url: '/ai/skill-gap', method: 'POST', body }),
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
      query: (message) => ({ url: '/ai/chat', method: 'POST', body: { message } }),
      invalidatesTags: ['AiChat'],
    }),
    getChatHistory: builder.query({
      query: () => '/ai/chat/history',
      providesTags: ['AiChat'],
    }),
  }),
});

export const {
  useAnalyzeResumeMutation,
  useSkillGapMutation,
  useCareerGuidanceMutation,
  useStartInterviewMutation,
  useAnswerInterviewMutation,
  useGetInterviewSessionQuery,
  useGetRecommendedInternshipsQuery,
  useGetRecommendedJobsQuery,
  useGetRecommendedMentorsQuery,
  useGetRecommendedProjectsQuery,
  useSendChatMessageMutation,
  useGetChatHistoryQuery,
} = aiApi;