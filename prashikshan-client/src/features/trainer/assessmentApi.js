import { baseApi } from '../../app/api/baseApi';

export const assessmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBatchAssessments: builder.query({
      query: (batchId) => `/assessments/batch/${batchId}`,
      transformResponse: (res) => res.data,
      providesTags: ['Assessment'],
    }),
    getAssessmentById: builder.query({
      query: (id) => `/assessments/${id}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'Assessment', id }],
    }),
    createAssessment: builder.mutation({
      query: (data) => ({ url: '/assessments', method: 'POST', body: data }),
      invalidatesTags: ['Assessment'],
    }),
    updateAssessment: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/assessments/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Assessment'],
    }),
    submitAssessment: builder.mutation({
      query: ({ id, answers }) => ({ url: `/assessments/${id}/submit`, method: 'POST', body: { answers } }),
      invalidatesTags: ['Assessment'],
    }),
    getAssessmentSubmissions: builder.query({
      query: (id) => `/assessments/${id}/submissions`,
      transformResponse: (res) => res.data,
      providesTags: ['Assessment'],
    }),
  }),
});

export const {
  useGetBatchAssessmentsQuery,
  useGetAssessmentByIdQuery,
  useCreateAssessmentMutation,
  useUpdateAssessmentMutation,
  useSubmitAssessmentMutation,
  useGetAssessmentSubmissionsQuery,
} = assessmentApi;