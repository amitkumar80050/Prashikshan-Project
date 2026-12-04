import { baseApi } from '../../app/api/baseApi';

export const resumeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listResumes: builder.query({
      query: () => '/resumes',
      providesTags: ['Resumes'],
    }),
    createResume: builder.mutation({
      query: (body) => ({ url: '/resumes', method: 'POST', body }),
      invalidatesTags: ['Resumes'],
    }),
    getResumeById: builder.query({
      query: (id) => `/resumes/${id}`,
      providesTags: (res, err, id) => [{ type: 'Resumes', id }],
    }),
    updateResume: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/resumes/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Resumes'],
    }),
    deleteResume: builder.mutation({
      query: (id) => ({ url: `/resumes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Resumes'],
    }),
    listResumeVersions: builder.query({
      query: (id) => `/resumes/${id}/versions`,
      providesTags: (res, err, id) => [{ type: 'ResumeVersions', id }],
    }),
    createResumeVersion: builder.mutation({
      query: ({ id, label }) => ({ url: `/resumes/${id}/versions`, method: 'POST', body: { label } }),
      invalidatesTags: (res, err, { id }) => [{ type: 'ResumeVersions', id }, 'Resumes'],
    }),
    restoreResumeVersion: builder.mutation({
      query: ({ id, versionId }) => ({ url: `/resumes/${id}/restore/${versionId}`, method: 'POST' }),
      invalidatesTags: ['Resumes'],
    }),
    updateResumeShare: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/resumes/${id}/share`, method: 'PATCH', body }),
      invalidatesTags: ['Resumes'],
    }),
    getPublicResume: builder.query({
      query: (shareToken) => `/public/resumes/${shareToken}`,
    }),
  }),
});

export const {
  useListResumesQuery,
  useCreateResumeMutation,
  useGetResumeByIdQuery,
  useUpdateResumeMutation,
  useDeleteResumeMutation,
  useListResumeVersionsQuery,
  useCreateResumeVersionMutation,
  useRestoreResumeVersionMutation,
  useUpdateResumeShareMutation,
  useGetPublicResumeQuery,
} = resumeApi;
