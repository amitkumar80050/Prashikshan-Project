import { baseApi } from '../../app/api/baseApi';

/**
 * Reference pattern every other module follows: inject endpoints into
 * the shared baseApi rather than creating a new API slice per module.
 */
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({ url: '/auth/login', method: 'POST', body: credentials }),
    }),
    register: builder.mutation({
      query: (payload) => ({ url: '/auth/register', method: 'POST', body: payload }),
    }),
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),

    // add inside authApi's injectEndpoints builder:
    getMe: builder.query({
      query: () => '/auth/me', // ⚠️ confirm this matches your backend route
      transformResponse: (res) => res.data,
      providesTags: ['User'],
    }),
    forgotPassword: builder.mutation({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
    }),
    resetPassword: builder.mutation({
      query: ({ uid, token, password }) => ({
        url: `/auth/reset-password?uid=${encodeURIComponent(uid)}&token=${encodeURIComponent(token)}`,
        method: 'POST',
        body: { password },
      }),
    }),
    requestOtp: builder.mutation({
      query: (body) => ({ url: '/auth/otp/request', method: 'POST', body }),
    }),
    verifyOtp: builder.mutation({
      query: (body) => ({ url: '/auth/otp/verify', method: 'POST', body }),
    }),
    resendVerification: builder.mutation({
      query: (body) => ({ url: '/auth/resend-verification', method: 'POST', body }),
    }),
    verifyRegistrationOtp: builder.mutation({
      query: (body) => ({ url: '/auth/verify-registration-otp', method: 'POST', body }),
    }),
    resendRegistrationOtp: builder.mutation({
      query: (body) => ({ url: '/auth/resend-registration-otp', method: 'POST', body }),
    }),
    googleLogin: builder.mutation({
      query: (body) => ({ url: '/auth/google', method: 'POST', body }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useResendVerificationMutation,
  useVerifyRegistrationOtpMutation,
  useResendRegistrationOtpMutation,
  useGoogleLoginMutation,
} = authApi;

