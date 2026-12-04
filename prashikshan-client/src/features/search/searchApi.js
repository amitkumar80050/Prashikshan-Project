import { baseApi } from '../../app/api/baseApi';

export const searchApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    search: builder.query({
      query: (params) => ({
        url: '/search',
        method: 'GET',
        params,
      }),
      providesTags: (result) =>
        result ? [{ type: 'GlobalSearch', id: 'LIST' }] : [{ type: 'GlobalSearch', id: 'LIST' }],
    }),

    getSuggestions: builder.query({
      query: (q) => ({
        url: '/search/suggestions',
        method: 'GET',
        params: { q },
      }),
    }),

    getRecentSearches: builder.query({
      query: () => ({
        url: '/search/recent',
        method: 'GET',
      }),
      providesTags: ['RecentSearch'],
    }),

    clearRecentSearches: builder.mutation({
      query: () => ({
        url: '/search/recent',
        method: 'DELETE',
      }),
      invalidatesTags: ['RecentSearch'],
    }),

    // Legacy query hooks for backwards compatibility
    globalSearch: builder.query({
      query: (q) => ({ url: '/search', method: 'GET', params: { q } }),
    }),

    advancedSearch: builder.query({
      query: (params) => ({ url: '/search/advanced', method: 'GET', params }),
    }),
  }),
});

export const {
  useSearchQuery,
  useLazySearchQuery,
  useGetSuggestionsQuery,
  useLazyGetSuggestionsQuery,
  useGetRecentSearchesQuery,
  useClearRecentSearchesMutation,
  useLazyGlobalSearchQuery,
  useAdvancedSearchQuery,
} = searchApi;
