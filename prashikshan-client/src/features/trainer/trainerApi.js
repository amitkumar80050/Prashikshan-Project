import { baseApi } from '../../app/api/baseApi';

export const trainerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // --- Dashboard ---
    getInstructorDashboard: builder.query({
      query: () => '/learning-dashboard/instructor',
      transformResponse: (response) => response.data,
    }),

    // --- Courses ---
    getMyCourses: builder.query({
      query: (params) => ({ url: '/courses', params }),
      providesTags: ['Course'],
    }),
    getCourse: builder.query({
      query: (courseId) => `/courses/${courseId}`,
      providesTags: ['Course'],
    }),
    createCourse: builder.mutation({
      query: (body) => ({ url: '/courses', method: 'POST', body }),
      invalidatesTags: ['Course'],
    }),
    updateCourse: builder.mutation({
      query: ({ courseId, ...body }) => ({ url: `/courses/${courseId}`, method: 'PATCH', body }),
      invalidatesTags: ['Course'],
    }),
    deleteCourse: builder.mutation({
      query: (courseId) => ({ url: `/courses/${courseId}`, method: 'DELETE' }),
      invalidatesTags: ['Course'],
    }),
    addModule: builder.mutation({
      query: ({ courseId, ...body }) => ({ url: `/courses/${courseId}/modules`, method: 'POST', body }),
      invalidatesTags: ['Course'],
    }),
    addVideo: builder.mutation({
      query: ({ courseId, moduleId, ...body }) => ({
        url: `/courses/${courseId}/modules/${moduleId}/videos`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Course'],
    }),

    // --- Batches ---
    getBatches: builder.query({
      query: (params) => ({ url: '/batches', params }),
      providesTags: ['Batch'],
    }),
    getBatch: builder.query({
      query: (batchId) => `/batches/${batchId}`,
      providesTags: ['Batch'],
    }),
    createBatch: builder.mutation({
      query: (body) => ({ url: '/batches', method: 'POST', body }),
      invalidatesTags: ['Batch', 'Course'],
    }),
    addStudentsToBatch: builder.mutation({
      query: ({ batchId, studentIds }) => ({ url: `/batches/${batchId}/students`, method: 'POST', body: { studentIds } }),
      invalidatesTags: ['Batch'],
    }),
    removeStudentFromBatch: builder.mutation({
      query: ({ batchId, studentId }) => ({ url: `/batches/${batchId}/students/${studentId}`, method: 'DELETE' }),
      invalidatesTags: ['Batch'],
    }),
    enrollBatchInCourse: builder.mutation({
      query: ({ courseId, batchId }) => ({ url: `/courses/${courseId}/enroll-batch`, method: 'POST', body: { batchId } }),
      invalidatesTags: ['Course', 'Batch'],
    }),

    // --- Batch attendance ---
    markAttendance: builder.mutation({
      query: (body) => ({ url: '/batch-attendance', method: 'POST', body }),
      invalidatesTags: ['Batch'],
    }),
    getAttendanceHistory: builder.query({
      query: (batchId) => `/batch-attendance/${batchId}`,
    }),

    // --- Assessments ---
    getAssessmentsForCourse: builder.query({
      query: (courseId) => `/assessments/course/${courseId}`,
      providesTags: ['Assessment'],
    }),
    createAssessment: builder.mutation({
      query: (body) => ({ url: '/assessments', method: 'POST', body }),
      invalidatesTags: ['Assessment'],
    }),
    getAssessmentSubmissions: builder.query({
      query: (assessmentId) => `/assessments/${assessmentId}/submissions`,
    }),

    // --- Assignments ---
    getAssignmentsForCourse: builder.query({
      query: (courseId) => `/assignments/course/${courseId}`,
      providesTags: ['Assignment'],
    }),
    createAssignment: builder.mutation({
      query: (body) => ({ url: '/assignments', method: 'POST', body }),
      invalidatesTags: ['Assignment'],
    }),
    getAssignmentSubmissions: builder.query({
      query: (assignmentId) => `/assignments/${assignmentId}/submissions`,
      providesTags: ['Assignment'],
    }),
    gradeSubmission: builder.mutation({
      query: ({ submissionId, ...body }) => ({ url: `/assignments/submissions/${submissionId}/grade`, method: 'PATCH', body }),
      invalidatesTags: ['Assignment'],
    }),

    // --- Certificates (trainer-side visibility) ---
    verifyCertificate: builder.query({
      query: (certificateNumber) => `/training-certificates/verify/${certificateNumber}`,
    }),
  }),
});

export const {
  useGetInstructorDashboardQuery,
  useGetMyCoursesQuery,
  useGetCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useAddModuleMutation,
  useAddVideoMutation,
  useGetBatchesQuery,
  useGetBatchQuery,
  useCreateBatchMutation,
  useAddStudentsToBatchMutation,
  useRemoveStudentFromBatchMutation,
  useEnrollBatchInCourseMutation,
  useMarkAttendanceMutation,
  useGetAttendanceHistoryQuery,
  useGetAssessmentsForCourseQuery,
  useCreateAssessmentMutation,
  useGetAssessmentSubmissionsQuery,
  useGetAssignmentsForCourseQuery,
  useCreateAssignmentMutation,
  useGetAssignmentSubmissionsQuery,
  useGradeSubmissionMutation,
  useLazyVerifyCertificateQuery,
} = trainerApi;