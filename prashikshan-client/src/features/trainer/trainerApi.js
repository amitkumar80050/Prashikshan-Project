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
      transformResponse: (response) => ({ items: response.data || [], meta: response.meta || {} }),
      providesTags: ['Course'],
    }),
    getCourse: builder.query({
      query: (courseId) => `/courses/${courseId}`,
      transformResponse: (response) => response.data,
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
      transformResponse: (response) => ({ items: response.data || [], meta: response.meta || {} }),
      providesTags: ['Batch'],
    }),
    getBatch: builder.query({
      query: (batchId) => `/batches/${batchId}`,
      transformResponse: (response) => response.data,
      providesTags: ['Batch'],
    }),
    getAvailableBatchStudents: builder.query({
      query: ({ batchId, search }) => ({ url: `/batches/${batchId}/students/available`, params: { search } }),
      transformResponse: (response) => response.data || [],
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
      invalidatesTags: ['BatchAttendance'],
    }),
    getAttendanceHistory: builder.query({
      query: (batchId) => `/batch-attendance/${batchId}`,
      transformResponse: (response) => response.data || [],
      providesTags: ['BatchAttendance'],
    }),
    getAttendanceForDate: builder.query({
      query: ({ batchId, date }) => ({ url: `/batch-attendance/${batchId}/by-date`, params: { date } }),
      transformResponse: (response) => response.data,
      providesTags: ['BatchAttendance'],
    }),

    // --- Assessments ---
    getAssessmentsForCourse: builder.query({
      query: (courseId) => `/assessments/course/${courseId}`,
      transformResponse: (response) => response.data || [],
      providesTags: ['Assessment'],
    }),
    createAssessment: builder.mutation({
      query: (body) => ({ url: '/assessments', method: 'POST', body }),
      invalidatesTags: ['Assessment'],
    }),
    getAssessmentSubmissions: builder.query({
      query: (assessmentId) => `/assessments/${assessmentId}/submissions`,
      transformResponse: (response) => response.data || [],
      providesTags: ['Assessment'],
    }),

    // --- Assignments ---
    getAssignmentsForCourse: builder.query({
      query: (courseId) => `/assignments/course/${courseId}`,
      transformResponse: (response) => response.data || [],
      providesTags: ['Assignment'],
    }),
    createAssignment: builder.mutation({
      query: (body) => ({ url: '/assignments', method: 'POST', body }),
      invalidatesTags: ['Assignment'],
    }),
    getAssignmentSubmissions: builder.query({
      query: (assignmentId) => `/assignments/${assignmentId}/submissions`,
      transformResponse: (response) => response.data || [],
      providesTags: ['Assignment'],
    }),
    gradeSubmission: builder.mutation({
      query: ({ submissionId, ...body }) => ({ url: `/assignments/submissions/${submissionId}/grade`, method: 'PATCH', body }),
      invalidatesTags: ['Assignment'],
    }),

    // --- Certificates (trainer-side visibility) ---
    verifyCertificate: builder.query({
      query: (certificateNumber) => `/training-certificates/verify/${certificateNumber}`,
      transformResponse: (response) => response.data,
    }),
    getCourseCertificates: builder.query({
      query: (courseId) => `/training-certificates/course/${courseId}`,
      transformResponse: (response) => response.data || [],
      providesTags: ['TrainingCertificate'],
    }),

    // --- Trainer and institute profile ---
    getTrainerProfile: builder.query({
      query: () => '/trainers/me',
      transformResponse: (response) => response.data,
      providesTags: ['Trainer'],
    }),
    updateTrainerProfile: builder.mutation({
      query: (body) => ({ url: '/trainers/me', method: 'PUT', body }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['Trainer'],
    }),

    // --- Batch live classes ---
    getLiveClasses: builder.query({
      query: () => '/meetings',
      transformResponse: (response) => response.data || [],
      providesTags: ['Webinar'],
    }),
    scheduleLiveClass: builder.mutation({
      query: (body) => ({ url: '/meetings', method: 'POST', body }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['Webinar'],
    }),
    updateLiveClassStatus: builder.mutation({
      query: ({ meetingId, status }) => ({
        url: `/meetings/${meetingId}/${status}`,
        method: 'PATCH',
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['Webinar'],
    }),
    trainingAssist: builder.mutation({
      query: (body) => ({ url: '/ai/training/assist', method: 'POST', body }),
      transformResponse: (response) => response.data,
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
  useGetAvailableBatchStudentsQuery,
  useCreateBatchMutation,
  useAddStudentsToBatchMutation,
  useRemoveStudentFromBatchMutation,
  useEnrollBatchInCourseMutation,
  useMarkAttendanceMutation,
  useGetAttendanceHistoryQuery,
  useGetAttendanceForDateQuery,
  useGetAssessmentsForCourseQuery,
  useCreateAssessmentMutation,
  useGetAssessmentSubmissionsQuery,
  useGetAssignmentsForCourseQuery,
  useCreateAssignmentMutation,
  useGetAssignmentSubmissionsQuery,
  useGradeSubmissionMutation,
  useLazyVerifyCertificateQuery,
  useGetCourseCertificatesQuery,
  useGetTrainerProfileQuery,
  useUpdateTrainerProfileMutation,
  useGetLiveClassesQuery,
  useScheduleLiveClassMutation,
  useUpdateLiveClassStatusMutation,
  useTrainingAssistMutation,
} = trainerApi;