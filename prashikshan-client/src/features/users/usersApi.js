import { baseApi } from '../../app/api/baseApi';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listUsers: builder.query({
      query: (params) => ({ url: '/users', method: 'GET', params }),
      providesTags: ['Users'],
    }),
    getUser: builder.query({
      query: (id) => `/users/${id}`,
      providesTags: (r, e, id) => [{ type: 'Users', id }],
    }),
    updateUserProfile: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Users'],
    }),
    assignUserRole: builder.mutation({
      query: ({ id, role }) => ({ url: `/users/${id}/role`, method: 'PATCH', body: { role } }),
      invalidatesTags: ['Users'],
    }),
    deactivateUser: builder.mutation({
      query: (id) => ({ url: `/users/${id}/deactivate`, method: 'PATCH' }),
      invalidatesTags: ['Users'],
    }),
    reactivateUser: builder.mutation({
      query: (id) => ({ url: `/users/${id}/reactivate`, method: 'PATCH' }),
      invalidatesTags: ['Users'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),
    uploadAvatar: builder.mutation({
      query: ({ id, formData }) => ({ url: `/users/${id}/avatar`, method: 'POST', body: formData }),
      invalidatesTags: (r, e, { id }) => [{ type: 'Users', id }],
    }),

    getMyProfile: builder.query({
      query: () => '/users/me',
      providesTags: ['MyProfile'],
    }),
    updateMyProfile: builder.mutation({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      invalidatesTags: ['MyProfile'],
    }),
    uploadMyAvatar: builder.mutation({
      query: (formData) => ({ url: '/users/me/avatar', method: 'POST', body: formData }),
      invalidatesTags: ['MyProfile'],
    }),
    getMySettings: builder.query({
      query: () => '/users/me/settings',
      providesTags: ['MySettings'],
    }),
    updateMySettings: builder.mutation({
      query: (body) => ({ url: '/users/me/settings', method: 'PATCH', body }),
      invalidatesTags: ['MySettings'],
    }),
    changePassword: builder.mutation({
      query: (body) => ({ url: '/users/me/change-password', method: 'PATCH', body }),
    }),
  }),
});

export const {
  useListUsersQuery,
  useGetUserQuery,
  useUpdateUserProfileMutation,
  useAssignUserRoleMutation,
  useDeactivateUserMutation,
  useReactivateUserMutation,
  useDeleteUserMutation,
  useUploadAvatarMutation,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useUploadMyAvatarMutation,
  useGetMySettingsQuery,
  useUpdateMySettingsMutation,
  useChangePasswordMutation,
} = usersApi;

