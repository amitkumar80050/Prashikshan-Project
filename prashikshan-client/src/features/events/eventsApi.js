import { baseApi } from '../../app/api/baseApi';

export const eventsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEvents: builder.query({
      query: (params = {}) => ({
        url: '/events',
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ _id }) => ({ type: 'Event', id: _id })),
              { type: 'Event', id: 'LIST' },
            ]
          : [{ type: 'Event', id: 'LIST' }],
    }),

    getEventById: builder.query({
      query: (id) => `/events/${id}`,
      providesTags: (result, error, id) => [{ type: 'Event', id }],
    }),

    getMyEvents: builder.query({
      query: () => '/events/mine',
      providesTags: [{ type: 'Event', id: 'MY_EVENTS' }],
    }),

    getMyRegistrations: builder.query({
      query: () => '/events/my-registrations',
      providesTags: [{ type: 'EventRegistration', id: 'MY_REGS' }],
    }),

    getCalendarEvents: builder.query({
      query: (params = {}) => ({
        url: '/events/calendar',
        params,
      }),
      providesTags: [{ type: 'Event', id: 'CALENDAR' }],
    }),

    createEvent: builder.mutation({
      query: (body) => ({
        url: '/events',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Event', id: 'LIST' },
        { type: 'Event', id: 'CALENDAR' },
        { type: 'Event', id: 'MY_EVENTS' },
      ],
    }),

    updateEvent: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/events/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Event', id },
        { type: 'Event', id: 'LIST' },
        { type: 'Event', id: 'CALENDAR' },
        { type: 'Event', id: 'MY_EVENTS' },
      ],
    }),

    deleteEvent: builder.mutation({
      query: (id) => ({
        url: `/events/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'Event', id: 'LIST' },
        { type: 'Event', id: 'CALENDAR' },
        { type: 'Event', id: 'MY_EVENTS' },
      ],
    }),

    registerForEvent: builder.mutation({
      query: (id) => ({
        url: `/events/${id}/register`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Event', id },
        { type: 'Event', id: 'LIST' },
        { type: 'EventRegistration', id: 'MY_REGS' },
      ],
    }),

    cancelRegistration: builder.mutation({
      query: (id) => ({
        url: `/events/${id}/cancel-registration`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Event', id },
        { type: 'Event', id: 'LIST' },
        { type: 'EventRegistration', id: 'MY_REGS' },
      ],
    }),

    getEventRegistrations: builder.query({
      query: (id) => `/events/${id}/registrations`,
      providesTags: (result, error, id) => [{ type: 'EventRegistration', id }],
    }),

    markAttendance: builder.mutation({
      query: ({ id, attendees }) => ({
        url: `/events/${id}/attendance`,
        method: 'PATCH',
        body: { attendees },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Event', id },
        { type: 'EventRegistration', id },
      ],
    }),

    submitFeedback: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/events/${id}/feedback`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Event', id },
        { type: 'EventFeedback', id },
      ],
    }),

    getEventFeedback: builder.query({
      query: (id) => `/events/${id}/feedback`,
      providesTags: (result, error, id) => [{ type: 'EventFeedback', id }],
    }),

    issueCertificates: builder.mutation({
      query: (id) => ({
        url: `/events/${id}/certificates/issue`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Event', id },
        { type: 'EventRegistration', id },
        'Certificate',
      ],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventByIdQuery,
  useGetMyEventsQuery,
  useGetMyRegistrationsQuery,
  useGetCalendarEventsQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
  useRegisterForEventMutation,
  useCancelRegistrationMutation,
  useGetEventRegistrationsQuery,
  useMarkAttendanceMutation,
  useSubmitFeedbackMutation,
  useGetEventFeedbackQuery,
  useIssueCertificatesMutation,
} = eventsApi;
