import { baseApi } from '../../app/api/baseApi';

export const interviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyInterviews: builder.query({
      query: () => '/interviews',
      transformResponse: (res) => res.data,
      providesTags: ['Interview'],
    }),
    scheduleInterview: builder.mutation({
      query: (data) => ({ url: '/interviews', method: 'POST', body: data }),
      invalidatesTags: ['Interview'],
    }),
    updateInterview: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/interviews/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Interview'],
    }),
    submitInterviewFeedback: builder.mutation({
      query: ({ id, feedback }) => ({
        url: `/interviews/${id}/feedback`,
        method: 'PATCH',
        body: { feedback },
      }),
      invalidatesTags: ['Interview'],
    }),
  }),
});

export const {
  useGetMyInterviewsQuery,
  useScheduleInterviewMutation,
  useUpdateInterviewMutation,
  useSubmitInterviewFeedbackMutation,
} = interviewApi;