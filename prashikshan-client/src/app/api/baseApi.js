import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';
import { setCredentials, logout } from '../../features/auth/authSlice';
import { API_BASE_URL } from '../../config/apiConfig';

// Prevents multiple simultaneous refresh calls if several queries 401 at once
const mutex = new Mutex();

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function accessTokenExpiresSoon() {
  const token = localStorage.getItem('accessToken');
  if (!token || token === 'undefined' || token === 'null' || typeof token !== 'string') return false;

  try {
    const parts = token.split('.');
    if (parts.length < 2) return false;
    const payloadPart = parts[1];
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
    return Number(payload.exp) <= Math.floor(Date.now() / 1000) + 60;
  } catch {
    return false;
  }
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: 'include', // send the httpOnly refresh cookie
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('accessToken');
    if (token && token !== 'undefined' && token !== 'null') headers.set('authorization', `Bearer ${token}`);

    // Required by the server's CSRF middleware for /auth/logout and
    // /auth/refresh-token (double-submit cookie pattern — see Phase 22)
    const csrfToken = getCookie('XSRF-TOKEN');
    if (csrfToken) headers.set('x-xsrf-token', csrfToken);

    return headers;
  },
});

async function refreshAccessToken(api, extraOptions) {
  await mutex.waitForUnlock();
  const release = await mutex.acquire();

  try {
    const refreshResult = await rawBaseQuery(
      { url: '/auth/refresh-token', method: 'POST' },
      api,
      extraOptions
    );
    const newAccessToken = refreshResult.data?.data?.accessToken;

    if (newAccessToken) {
      localStorage.setItem('accessToken', newAccessToken);
      api.dispatch(setCredentials({ user: api.getState().auth.user, accessToken: newAccessToken }));
      return newAccessToken;
    }

    api.dispatch(logout());
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    return null;
  } finally {
    release();
  }
}

const baseQueryWithReauth = async (args, api, extraOptions) => {
  await mutex.waitForUnlock();

  const url = typeof args === 'string' ? args : args?.url || '';
  const isAuthEndpoint = url.includes('/auth/');

  // Refresh shortly before expiry so protected calls do not first fail with a
  // 401 and generate a noisy browser-console error.
  if (!isAuthEndpoint && accessTokenExpiresSoon() && !(await refreshAccessToken(api, extraOptions))) {
    return { error: { status: 401, data: { message: 'Session expired. Please sign in again.' } } };
  }

  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && !isAuthEndpoint) {
    if (!mutex.isLocked()) {
      const newAccessToken = await refreshAccessToken(api, extraOptions);
      if (newAccessToken) result = await rawBaseQuery(args, api, extraOptions);
    } else {
      await mutex.waitForUnlock();
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'User','Users','Students','Student','StudentProfile','College', 'CollegeDashboard', 'Faculty', 'CollegeAttendance', 'Notices', 'Company', 'Mentor',
    'Internship', 'Job', 'Application', 'Course', 'Project',
    'Certificate', 'Notification',
    'HR', 'Interview', 'InterviewSession', 'AiChat', 'Batch', 'Trainer', 'Assessment',
    'Assignment', 'Webinar', 'MentorSession', 'ProjectReview',
    'BatchAttendance', 'TrainingCertificate',
    'Bookmarks', 'AdminOverview', 'PendingMentors', 'PendingCompanies', 'Announcements',
    'Internships','MyProfile','MySettings', 'MyApplications', 'PostingApplications',
    'InternshipApplication','Chat', 'Message', 'Notification', 'ForumThread', 'ForumPost',
    'DailyLog','DailyLogs','TopbarChats',  'AdminUser', 'AuditLog', 'Announcement', 'PlatformSetting', 'WeeklyReports', 'Attendance', 'Certificate','Recruiters',
    'Team', 'TeamTask', 'TeamMessage', 'TeamFile',
    'Event', 'EventRegistration', 'EventFeedback',
    'Hackathon', 'HackathonTeam', 'HackathonSubmission', 'JudgeEvaluation',
    'AlumniProfile', 'AlumniConnection', 'AlumniReferral', 'AlumniStory',
    'ForumQuestion', 'ForumAnswer', 'ForumComment', 'ForumReport', 'ForumAuditLog',
    'GamificationProfile', 'GamificationBadge', 'GamificationChallenge', 'GamificationLeaderboard',
    'GlobalSearch', 'RecentSearch',
    'Drives', 'DriveApplications', 'DriveInterviews', 'DriveOffers',
  ],

  endpoints: () => ({}),
});
