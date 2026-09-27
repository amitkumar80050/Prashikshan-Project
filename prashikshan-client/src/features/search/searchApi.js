import { baseApi } from '../../app/api/baseApi';

export const searchApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    globalSearch: builder.query({
      query: (q) => ({ url: '/search', method: 'GET', params: { q } }),
    }),
    advancedSearch: builder.query({
      query: (params) => ({ url: '/search/advanced', method: 'GET', params }),
    }),
  }),
});

export const { useLazyGlobalSearchQuery, useAdvancedSearchQuery } = searchApi;
