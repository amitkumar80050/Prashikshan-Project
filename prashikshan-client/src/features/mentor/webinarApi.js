import { baseApi } from '../../app/api/baseApi';

export const webinarApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllWebinars: builder.query({
      query: (params) => ({ url: '/mentors/webinars', params }),
      transformResponse: (res) => res.data,
      providesTags: ['Webinar'],
    }),
    createWebinar: builder.mutation({
      query: (data) => ({ url: '/mentors/webinars', method: 'POST', body: data }),
      invalidatesTags: ['Webinar'],
    }),
    registerForWebinar: builder.mutation({
      query: ({ id, studentId }) => ({
        url: `/mentors/webinars/${id}/register`,
        method: 'POST',
        body: { studentId },
      }),
      invalidatesTags: ['Webinar'],
    }),
  }),
});

export const {
  useGetAllWebinarsQuery,
  useCreateWebinarMutation,
  useRegisterForWebinarMutation,
} = webinarApi;