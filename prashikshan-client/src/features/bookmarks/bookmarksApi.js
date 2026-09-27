import { baseApi } from '../../app/api/baseApi';

export const bookmarksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listBookmarks: builder.query({
      query: (params) => ({ url: '/bookmarks', method: 'GET', params }),
      providesTags: ['Bookmarks'],
    }),
    toggleBookmark: builder.mutation({
      query: (body) => ({ url: '/bookmarks/toggle', method: 'POST', body }),
      invalidatesTags: ['Bookmarks'],
    }),
  }),
});

export const { useListBookmarksQuery, useToggleBookmarkMutation } = bookmarksApi;