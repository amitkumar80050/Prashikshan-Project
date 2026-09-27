import { baseApi } from '../../app/api/baseApi';

export const sessionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMySessions: builder.query({
      query: () => '/mentors/sessions/mine',
      transformResponse: (res) => res.data,
      providesTags: ['MentorSession'],
    }),
    scheduleSession: builder.mutation({
      query: (data) => ({ url: '/mentors/sessions', method: 'POST', body: data }),
      invalidatesTags: ['MentorSession'],
    }),
    updateSession: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/mentors/sessions/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['MentorSession'],
    }),
    cancelSession: builder.mutation({
      query: (id) => ({ url: `/mentors/sessions/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['MentorSession'],
    }),
  }),
});

export const {
  useGetMySessionsQuery,
  useScheduleSessionMutation,
  useUpdateSessionMutation,
  useCancelSessionMutation,
} = sessionApi;