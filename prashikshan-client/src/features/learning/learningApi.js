import { baseApi } from '../../app/api/baseApi';

export const learningApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // --- Dashboard ---
    getStudentLearningDashboard: builder.query({
      query: () => '/learning-dashboard/student',
      transformResponse: (response) => response?.data ?? response ?? {},
    }),

    // --- Courses (browse + player) ---
    getCourses: builder.query({
      query: (params) => ({ url: '/courses', params }),
      providesTags: ['Course'],
    }),
    getCourse: builder.query({
      query: (courseId) => `/courses/${courseId}`,
      providesTags: ['Course'],
    }),
    markVideoWatched: builder.mutation({
      query: ({ courseId, videoId, batchId }) => ({
        url: `/courses/${courseId}/videos/${videoId}/watched`,
        method: 'POST',
        body: { batchId },
      }),
      invalidatesTags: ['Course'],
    }),

    // --- Assessments ---
    getAssessmentsForCourse: builder.query({
      query: (courseId) => `/assessments/course/${courseId}`,
      providesTags: ['Assessment'],
    }),
    getAssessmentForAttempt: builder.query({
      query: (assessmentId) => `/assessments/${assessmentId}/attempt`,
    }),
    submitAssessment: builder.mutation({
      query: ({ assessmentId, ...body }) => ({ url: `/assessments/${assessmentId}/submit`, method: 'POST', body }),
      invalidatesTags: ['Assessment', 'Course'],
    }),
    getMyAttempts: builder.query({
      query: (assessmentId) => `/assessments/${assessmentId}/my-attempts`,
    }),

    // --- Assignments ---
    getAssignmentsForCourse: builder.query({
      query: (courseId) => `/assignments/course/${courseId}`,
      providesTags: ['Assignment'],
    }),
    getMySubmission: builder.query({
      query: (assignmentId) => `/assignments/${assignmentId}/my-submission`,
    }),
    submitAssignment: builder.mutation({
      query: ({ assignmentId, ...body }) => ({ url: `/assignments/${assignmentId}/submit`, method: 'POST', body }),
      invalidatesTags: ['Assignment', 'Course'],
    }),

    // --- Certificates ---
    getMyCertificates: builder.query({
      query: () => '/training-certificates/mine',
      providesTags: ['TrainingCertificate'],
    }),
  }),
});

export const {
  useGetStudentLearningDashboardQuery,
  useGetCoursesQuery,
  useGetCourseQuery,
  useMarkVideoWatchedMutation,
  useGetAssessmentsForCourseQuery,
  useGetAssessmentForAttemptQuery,
  useSubmitAssessmentMutation,
  useGetMyAttemptsQuery,
  useGetAssignmentsForCourseQuery,
  useGetMySubmissionQuery,
  useSubmitAssignmentMutation,
  useGetMyCertificatesQuery,
} = learningApi;
