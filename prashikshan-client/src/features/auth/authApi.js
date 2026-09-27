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

  }),
});

export const { useLoginMutation, useRegisterMutation, useLogoutMutation, useGetMeQuery } = authApi;
