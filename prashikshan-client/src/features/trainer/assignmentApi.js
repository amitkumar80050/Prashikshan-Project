import { baseApi } from '../../app/api/baseApi';

export const assignmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBatchAssignments: builder.query({
      query: (batchId) => `/assignments/batch/${batchId}`,
      transformResponse: (res) => res.data,
      providesTags: ['Assignment'],
    }),
    createAssignment: builder.mutation({
      query: (data) => ({ url: '/assignments', method: 'POST', body: data }),
      invalidatesTags: ['Assignment'],
    }),
    submitAssignment: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/assignments/${id}/submit`, method: 'POST', body: data }),
      invalidatesTags: ['Assignment'],
    }),
    getAssignmentSubmissions: builder.query({
      query: (id) => `/assignments/${id}/submissions`,
      transformResponse: (res) => res.data,
      providesTags: ['Assignment'],
    }),
    gradeSubmission: builder.mutation({
      query: ({ submissionId, ...data }) => ({
        url: `/assignments/submissions/${submissionId}/grade`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Assignment'],
    }),
  }),
});

export const {
  useGetBatchAssignmentsQuery,
  useCreateAssignmentMutation,
  useSubmitAssignmentMutation,
  useGetAssignmentSubmissionsQuery,
  useGradeSubmissionMutation,
} = assignmentApi;