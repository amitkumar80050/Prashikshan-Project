import { baseApi } from '../../app/api/baseApi';

export const meetingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listMeetings: builder.query({
      query: () => '/meetings',
      providesTags: ['Meetings'],
    }),
    getMeeting: builder.query({
      query: (id) => `/meetings/${id}`,
      providesTags: (r, e, id) => [{ type: 'Meetings', id }],
    }),
    scheduleMeeting: builder.mutation({
      query: (body) => ({ url: '/meetings', method: 'POST', body }),
      invalidatesTags: ['Meetings'],
    }),
    startMeeting: builder.mutation({
      query: (id) => ({ url: `/meetings/${id}/start`, method: 'PATCH' }),
      invalidatesTags: ['Meetings'],
    }),
    completeMeeting: builder.mutation({
      query: (id) => ({ url: `/meetings/${id}/complete`, method: 'PATCH' }),
      invalidatesTags: ['Meetings'],
    }),
    cancelMeeting: builder.mutation({
      query: (id) => ({ url: `/meetings/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['Meetings'],
    }),
  }),
});

export const {
  useListMeetingsQuery,
  useGetMeetingQuery,
  useScheduleMeetingMutation,
  useStartMeetingMutation,
  useCompleteMeetingMutation,
  useCancelMeetingMutation,
} = meetingsApi;
