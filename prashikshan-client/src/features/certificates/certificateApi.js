import { baseApi } from '../../app/api/baseApi';

export const certificateApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyWallet: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.type && params.type !== 'all') queryParams.append('type', params.type);
        if (params.search) queryParams.append('search', params.search);
        const qs = queryParams.toString();
        return `/certificates/wallet${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res) => res.data,
      providesTags: ['Certificate'],
    }),

    getIssuedCertificates: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.type && params.type !== 'all') queryParams.append('type', params.type);
        if (params.search) queryParams.append('search', params.search);
        const qs = queryParams.toString();
        return `/certificates/issued${qs ? `?${qs}` : ''}`;
      },
      transformResponse: (res) => res.data,
      providesTags: ['Certificate'],
    }),

    getCertificateStats: builder.query({
      query: () => '/certificates/stats',
      transformResponse: (res) => res.data,
      providesTags: ['Certificate'],
    }),

    getCertificateById: builder.query({
      query: (id) => `/certificates/${id}`,
      transformResponse: (res) => res.data,
      providesTags: (r, e, id) => [{ type: 'Certificate', id }],
    }),

    verifyCertificate: builder.query({
      query: (certNumber) => `/certificates/verify/${encodeURIComponent(certNumber)}`,
      transformResponse: (res) => res.data,
    }),

    verifyTrainingCertificate: builder.query({
      query: (certNumber) => `/training-certificates/verify/${encodeURIComponent(certNumber)}`,
      transformResponse: (res) => res.data,
    }),

    issueCertificate: builder.mutation({
      query: (data) => ({ url: '/certificates', method: 'POST', body: data }),
      invalidatesTags: ['Certificate'],
    }),

    revokeCertificate: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/certificates/${id}/revoke`,
        method: 'PATCH',
        body: { reason },
      }),
      invalidatesTags: ['Certificate'],
    }),
  }),
});

export const {
  useGetMyWalletQuery,
  useGetIssuedCertificatesQuery,
  useGetCertificateStatsQuery,
  useGetCertificateByIdQuery,
  useLazyVerifyCertificateQuery,
  useVerifyCertificateQuery,
  useLazyVerifyTrainingCertificateQuery,
  useIssueCertificateMutation,
  useRevokeCertificateMutation,
} = certificateApi;