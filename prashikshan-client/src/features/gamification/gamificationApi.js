import { baseApi } from '../../app/api/baseApi';

export const gamificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGamificationProfile: builder.query({
      query: () => '/gamification/profile',
      transformResponse: (response) => response.data || {},
      providesTags: ['GamificationProfile'],
    }),

    claimDailyCheckin: builder.mutation({
      query: () => ({
        url: '/gamification/daily-checkin',
        method: 'POST',
      }),
      invalidatesTags: ['GamificationProfile', 'GamificationLeaderboard', 'GamificationChallenge'],
    }),

    getGamificationBadges: builder.query({
      query: () => '/gamification/badges',
      transformResponse: (response) => response.data || [],
      providesTags: ['GamificationBadge'],
    }),

    getGamificationChallenges: builder.query({
      query: () => '/gamification/challenges',
      transformResponse: (response) => response.data || [],
      providesTags: ['GamificationChallenge'],
    }),

    claimGamificationChallenge: builder.mutation({
      query: (challengeId) => ({
        url: `/gamification/challenges/${challengeId}/claim`,
        method: 'POST',
      }),
      invalidatesTags: [
        'GamificationChallenge',
        'GamificationProfile',
        'GamificationBadge',
        'GamificationLeaderboard',
      ],
    }),

    getGamificationLeaderboard: builder.query({
      query: (params) => ({
        url: '/gamification/leaderboard',
        params,
      }),
      transformResponse: (response) => ({
        leaderboard: response.data || [],
        pagination: response.meta || { page: 1, limit: 20, total: 0, totalPages: 1 },
      }),
      providesTags: ['GamificationLeaderboard'],
    }),
  }),
});

export const {
  useGetGamificationProfileQuery,
  useClaimDailyCheckinMutation,
  useGetGamificationBadgesQuery,
  useGetGamificationChallengesQuery,
  useClaimGamificationChallengeMutation,
  useGetGamificationLeaderboardQuery,
} = gamificationApi;
