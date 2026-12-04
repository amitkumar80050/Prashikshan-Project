import { baseApi } from '../../app/api/baseApi';

export const hackathonsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHackathons: builder.query({
      query: (params = {}) => ({
        url: '/hackathons',
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ _id }) => ({ type: 'Hackathon', id: _id })),
              { type: 'Hackathon', id: 'LIST' },
            ]
          : [{ type: 'Hackathon', id: 'LIST' }],
    }),

    getHackathonById: builder.query({
      query: (id) => `/hackathons/${id}`,
      providesTags: (result, error, id) => [
        { type: 'Hackathon', id },
        { type: 'HackathonTeam', id: `HACKATHON_${id}` },
      ],
    }),

    createHackathon: builder.mutation({
      query: (body) => ({
        url: '/hackathons',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Hackathon', id: 'LIST' }],
    }),

    updateHackathon: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/hackathons/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Hackathon', id },
        { type: 'Hackathon', id: 'LIST' },
      ],
    }),

    assignJudges: builder.mutation({
      query: ({ id, judgeIds }) => ({
        url: `/hackathons/${id}/judges`,
        method: 'POST',
        body: { judgeIds },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Hackathon', id }],
    }),

    getProblemStatements: builder.query({
      query: (hackathonId) => `/hackathons/${hackathonId}/problems`,
      providesTags: (result, error, hackathonId) => [
        { type: 'Hackathon', id: `PROBLEMS_${hackathonId}` },
      ],
    }),

    createProblemStatement: builder.mutation({
      query: ({ hackathonId, ...body }) => ({
        url: `/hackathons/${hackathonId}/problems`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { hackathonId }) => [
        { type: 'Hackathon', id: hackathonId },
        { type: 'Hackathon', id: `PROBLEMS_${hackathonId}` },
      ],
    }),

    createTeam: builder.mutation({
      query: ({ hackathonId, ...body }) => ({
        url: `/hackathons/${hackathonId}/teams`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { hackathonId }) => [
        { type: 'Hackathon', id: hackathonId },
        { type: 'HackathonTeam', id: `HACKATHON_${hackathonId}` },
      ],
    }),

    joinTeam: builder.mutation({
      query: ({ hackathonId, inviteCode }) => ({
        url: `/hackathons/${hackathonId}/teams/join`,
        method: 'POST',
        body: { inviteCode },
      }),
      invalidatesTags: (result, error, { hackathonId }) => [
        { type: 'Hackathon', id: hackathonId },
        { type: 'HackathonTeam', id: `HACKATHON_${hackathonId}` },
      ],
    }),

    getMyTeam: builder.query({
      query: (hackathonId) => `/hackathons/${hackathonId}/my-team`,
      providesTags: (result, error, hackathonId) => [
        { type: 'HackathonTeam', id: `HACKATHON_${hackathonId}` },
      ],
    }),

    getTeamById: builder.query({
      query: ({ hackathonId, teamId }) => `/hackathons/${hackathonId}/teams/${teamId}`,
      providesTags: (result, error, { teamId }) => [{ type: 'HackathonTeam', id: teamId }],
    }),

    selectProblemStatement: builder.mutation({
      query: ({ hackathonId, teamId, problemStatementId }) => ({
        url: `/hackathons/${hackathonId}/teams/${teamId}/problem`,
        method: 'PATCH',
        body: { problemStatementId },
      }),
      invalidatesTags: (result, error, { hackathonId, teamId }) => [
        { type: 'HackathonTeam', id: teamId },
        { type: 'HackathonTeam', id: `HACKATHON_${hackathonId}` },
      ],
    }),

    createOrUpdateSubmission: builder.mutation({
      query: ({ hackathonId, ...body }) => ({
        url: `/hackathons/${hackathonId}/submissions`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { hackathonId }) => [
        { type: 'Hackathon', id: hackathonId },
        { type: 'HackathonTeam', id: `HACKATHON_${hackathonId}` },
        { type: 'HackathonSubmission', id: hackathonId },
      ],
    }),

    getSubmissions: builder.query({
      query: (hackathonId) => `/hackathons/${hackathonId}/submissions`,
      providesTags: (result, error, hackathonId) => [
        { type: 'HackathonSubmission', id: hackathonId },
      ],
    }),

    submitJudgeEvaluation: builder.mutation({
      query: ({ hackathonId, submissionId, ...body }) => ({
        url: `/hackathons/${hackathonId}/submissions/${submissionId}/evaluate`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { hackathonId }) => [
        { type: 'HackathonSubmission', id: hackathonId },
        { type: 'JudgeEvaluation', id: hackathonId },
      ],
    }),

    getJudgeEvaluations: builder.query({
      query: ({ hackathonId, submissionId }) =>
        `/hackathons/${hackathonId}/submissions/${submissionId}/evaluations`,
      providesTags: (result, error, { hackathonId }) => [
        { type: 'JudgeEvaluation', id: hackathonId },
      ],
    }),

    getLeaderboard: builder.query({
      query: (hackathonId) => `/hackathons/${hackathonId}/leaderboard`,
      providesTags: (result, error, hackathonId) => [
        { type: 'HackathonSubmission', id: `LEADERBOARD_${hackathonId}` },
      ],
    }),

    publishResults: builder.mutation({
      query: ({ hackathonId, ...body }) => ({
        url: `/hackathons/${hackathonId}/results/publish`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { hackathonId }) => [
        { type: 'Hackathon', id: hackathonId },
        { type: 'HackathonSubmission', id: `LEADERBOARD_${hackathonId}` },
      ],
    }),

    issueHackathonCertificates: builder.mutation({
      query: (hackathonId) => ({
        url: `/hackathons/${hackathonId}/certificates/issue`,
        method: 'POST',
      }),
      invalidatesTags: ['Certificate'],
    }),
  }),
});

export const {
  useGetHackathonsQuery,
  useGetHackathonByIdQuery,
  useCreateHackathonMutation,
  useUpdateHackathonMutation,
  useAssignJudgesMutation,
  useGetProblemStatementsQuery,
  useCreateProblemStatementMutation,
  useCreateTeamMutation,
  useJoinTeamMutation,
  useGetMyTeamQuery,
  useGetTeamByIdQuery,
  useSelectProblemStatementMutation,
  useCreateOrUpdateSubmissionMutation,
  useGetSubmissionsQuery,
  useSubmitJudgeEvaluationMutation,
  useGetJudgeEvaluationsQuery,
  useGetLeaderboardQuery,
  usePublishResultsMutation,
  useIssueHackathonCertificatesMutation,
} = hackathonsApi;
