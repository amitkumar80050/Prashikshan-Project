import { baseApi } from '../../app/api/baseApi';

export const certificateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyWallet: builder.query({
      query: () => '/certificates/wallet',
      transformResponse: (res) => res.data,
      providesTags: ['Certificate'],
    }),
    getCertificateById: builder.query({
      query: (id) => `/certificates/${id}`,
      transformResponse: (res) => res.data,
      providesTags: (r, e, id) => [{ type: 'Certificate', id }],
    }),
    verifyCertificate: builder.query({
      query: (certNumber) => `/certificates/verify/${certNumber}`,
      transformResponse: (res) => res.data,
    }),
    issueCertificate: builder.mutation({
      query: (data) => ({ url: '/certificates', method: 'POST', body: data }),
      invalidatesTags: ['Certificate'],
    }),
  }),
});

export const {
  useGetMyWalletQuery,
  useGetCertificateByIdQuery,
  useLazyVerifyCertificateQuery,
  useIssueCertificateMutation,
} = certificateApi;