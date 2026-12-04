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

    addExperience: builder.mutation({
      query: (body) => ({ url: '/students/me/experience', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    updateExperience: builder.mutation({
      query: ({ experienceId, ...body }) => ({ url: `/students/me/experience/${experienceId}`, method: 'PATCH', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    removeExperience: builder.mutation({
      query: (experienceId) => ({ url: `/students/me/experience/${experienceId}`, method: 'DELETE' }),
      invalidatesTags: ['StudentProfile'],
    }),
    updateCareerGoal: builder.mutation({
      query: (body) => ({ url: '/students/me/career-goal', method: 'PUT', body }),
      invalidatesTags: ['StudentProfile'],
    }),

    addSkill: builder.mutation({
      query: (body) => ({ url: '/students/me/skills', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    updateSkill: builder.mutation({
      query: ({ skillId, ...body }) => ({ url: `/students/me/skills/${skillId}`, method: 'PATCH', body }),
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

    addCertification: builder.mutation({
      query: (body) => ({ url: '/students/me/certifications', method: 'POST', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    updateCertification: builder.mutation({
      query: ({ certificationId, ...body }) => ({ url: `/students/me/certifications/${certificationId}`, method: 'PATCH', body }),
      invalidatesTags: ['StudentProfile'],
    }),
    removeCertification: builder.mutation({
      query: (certificationId) => ({ url: `/students/me/certifications/${certificationId}`, method: 'DELETE' }),
      invalidatesTags: ['StudentProfile'],
    }),

    uploadResume: builder.mutation({
      query: (formData) => ({ url: '/students/me/resume', method: 'POST', body: formData }),
      invalidatesTags: ['StudentProfile'],
    }),
    deleteResume: builder.mutation({
      query: () => ({ url: '/students/me/resume', method: 'DELETE' }),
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
    updatePortfolioProject: builder.mutation({
      query: ({ projectId, ...body }) => ({ url: `/students/me/portfolio/projects/${projectId}`, method: 'PATCH', body }),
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
    updateStudentStatus: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/students/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Students', 'StudentProfile'],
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
  useAddExperienceMutation,
  useUpdateExperienceMutation,
  useRemoveExperienceMutation,
  useUpdateCareerGoalMutation,
  useAddSkillMutation,
  useUpdateSkillMutation,
  useRemoveSkillMutation,
  useAddAchievementMutation,
  useRemoveAchievementMutation,
  useAddCertificationMutation,
  useUpdateCertificationMutation,
  useRemoveCertificationMutation,
  useUploadResumeMutation,
  useDeleteResumeMutation,
  useUpdatePortfolioLinksMutation,
  useAddPortfolioProjectMutation,
  useUpdatePortfolioProjectMutation,
  useRemovePortfolioProjectMutation,
  useSyncGithubMutation,
  useListStudentsQuery,
  useGetStudentByIdQuery,
  useUpdateStudentStatusMutation,
} = studentApi;
