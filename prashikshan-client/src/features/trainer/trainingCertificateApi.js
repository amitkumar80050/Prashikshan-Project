import { baseApi } from '../../app/api/baseApi';

export const trainingCertificateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStudentCertificates: builder.query({
      query: (studentId) => `/training-certificates/student/${studentId}`,
      transformResponse: (res) => res.data,
      providesTags: ['TrainingCertificate'],
    }),
    issueCertificate: builder.mutation({
      query: (data) => ({ url: '/training-certificates', method: 'POST', body: data }),
      invalidatesTags: ['TrainingCertificate'],
    }),
  }),
});

export const { useGetStudentCertificatesQuery, useIssueCertificateMutation } = trainingCertificateApi;