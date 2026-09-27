import { baseApi } from '../../app/api/baseApi';

export const projectReviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyReviews: builder.query({
      query: () => '/mentors/reviews/mine',
      transformResponse: (res) => res.data,
      providesTags: ['ProjectReview'],
    }),
    createReview: builder.mutation({
      query: (data) => ({ url: '/mentors/reviews', method: 'POST', body: data }),
      invalidatesTags: ['ProjectReview'],
    }),
  }),
});

export const { useGetMyReviewsQuery, useCreateReviewMutation } = projectReviewApi;