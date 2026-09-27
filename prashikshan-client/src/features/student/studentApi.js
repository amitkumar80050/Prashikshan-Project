import { baseApi } from '../../app/api/baseApi';

export const studentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyStudentProfile: builder.query({
      query: () => '/students/me',
      providesTags: ['StudentProfile'],
    }),
    updateMyStudentProfile: builder.mutation({
      query: (body) => ({ url: '/students/me', method: 'PATCH', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    getStudentDashboard: builder.query({
      query: () => '/students/me/dashboard',
      transformResponse: (response) => response.data,
      providesTags: ['StudentProfile'],
    }),

    addEducation: builder.mutation({
      query: (body) => ({ url: '/students/me/education', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    updateEducation: builder.mutation({
      query: ({ eduId, ...body }) => ({ url: `/students/me/education/${eduId}`, method: 'PATCH', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    removeEducation: builder.mutation({
      query: (eduId) => ({ url: `/students/me/education/${eduId}`, method: 'DELETE' }),
      invalidatesTags: ['StudentProfile'],
    }),

    addSkill: builder.mutation({
      query: (body) => ({ url: '/students/me/skills', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    removeSkill: builder.mutation({
      query: (skillId) => ({ url: `/students/me/skills/${skillId}`, method: 'DELETE' }),
      invalidatesTags: ['StudentProfile'],
    }),

    addAchievement: builder.mutation({
      query: (body) => ({ url: '/students/me/achievements', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    removeAchievement: builder.mutation({
      query: (achievementId) => ({ url: `/students/me/achievements/${achievementId}`, method: 'DELETE' }),
      invalidatesTags: ['StudentProfile'],
    }),

    uploadResume: builder.mutation({
      query: (formData) => ({ url: '/students/me/resume', method: 'POST', body: formData }),
      invalidatesTags: ['StudentProfile'],
    }),

    updatePortfolioLinks: builder.mutation({
      query: (body) => ({ url: '/students/me/portfolio', method: 'PATCH', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    addPortfolioProject: builder.mutation({
      query: (body) => ({ url: '/students/me/portfolio/projects', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    removePortfolioProject: builder.mutation({
      query: (projectId) => ({ url: `/students/me/portfolio/projects/${projectId}`, method: 'DELETE' }),
      invalidatesTags: ['StudentProfile'],
    }),
    syncGithub: builder.mutation({
      query: () => ({ url: '/students/me/portfolio/github-sync', method: 'POST' }),
      invalidatesTags: ['StudentProfile'],
    }),

    listStudents: builder.query({
      query: (params) => ({ url: '/students', method: 'GET', params }),
      providesTags: ['Students'],
    }),
    getStudentById: builder.query({
      query: (id) => `/students/${id}`,
    }),
  }),
});

export const {
  useGetMyStudentProfileQuery,
  useUpdateMyStudentProfileMutation,
  useGetStudentDashboardQuery,
  useAddEducationMutation,
  useUpdateEducationMutation,
  useRemoveEducationMutation,
  useAddSkillMutation,
  useRemoveSkillMutation,
  useAddAchievementMutation,
  useRemoveAchievementMutation,
  useUploadResumeMutation,
  useUpdatePortfolioLinksMutation,
  useAddPortfolioProjectMutation,
  useRemovePortfolioProjectMutation,
  useSyncGithubMutation,
  useListStudentsQuery,
  useGetStudentByIdQuery,
} = studentApi;