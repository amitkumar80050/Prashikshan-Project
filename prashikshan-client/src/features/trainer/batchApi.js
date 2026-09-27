import { baseApi } from '../../app/api/baseApi';

export const batchApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllBatches: builder.query({
      query: (params) => ({ url: '/batches', params }),
      transformResponse: (res) => res.data,
      providesTags: ['Batch'],
    }),
    getBatchById: builder.query({
      query: (id) => `/batches/${id}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'Batch', id }],
    }),
    createBatch: builder.mutation({
      query: (data) => ({ url: '/batches', method: 'POST', body: data }),
      invalidatesTags: ['Batch'],
    }),
    updateBatch: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/batches/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Batch'],
    }),
    enrollStudent: builder.mutation({
      query: ({ id, studentId }) => ({ url: `/batches/${id}/enroll`, method: 'POST', body: { studentId } }),
      invalidatesTags: ['Batch'],
    }),
  }),
});

export const {
  useGetAllBatchesQuery,
  useGetBatchByIdQuery,
  useCreateBatchMutation,
  useUpdateBatchMutation,
  useEnrollStudentMutation,
} = batchApi;