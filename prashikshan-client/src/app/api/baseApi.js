import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';
import { setCredentials, logout } from '../../features/auth/authSlice';

// Prevents multiple simultaneous refresh calls if several queries 401 at once
const mutex = new Mutex();

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api/v1',
  credentials: 'include', // send the httpOnly refresh cookie
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('accessToken');
    if (token) headers.set('authorization', `Bearer ${token}`);

    // Required by the server's CSRF middleware for /auth/logout and
    // /auth/refresh-token (double-submit cookie pattern — see Phase 22)
    const csrfToken = getCookie('XSRF-TOKEN');
    if (csrfToken) headers.set('x-xsrf-token', csrfToken);

    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  await mutex.waitForUnlock();
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        const refreshResult = await rawBaseQuery(
          { url: '/auth/refresh-token', method: 'POST' },
          api,
          extraOptions
        );
        if (refreshResult.data?.data?.accessToken) {
          const newAccessToken = refreshResult.data.data.accessToken;
          localStorage.setItem('accessToken', newAccessToken);
          api.dispatch(setCredentials({ user: api.getState().auth.user, accessToken: newAccessToken }));
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          api.dispatch(logout());
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      } finally {
        release();
      }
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
  ],
  endpoints: () => ({}),
});
