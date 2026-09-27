/**
 * If src/utils/constants.js already exists with other exports, merge these
 * in rather than overwriting the file.
 */

const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  COLLEGE_ADMIN: 'college_admin',
  PLACEMENT_OFFICER: 'placement_officer',
  STUDENT: 'student',
  TRAINER: 'trainer',
  MENTOR: 'mentor',
  COMPANY_HR: 'company_hr',
  RECRUITER: 'recruiter',
  ALUMNI: 'alumni',
};

const TOKEN_TYPES = {
  REFRESH: 'refresh',
  EMAIL_VERIFICATION: 'email_verification',
  PASSWORD_RESET: 'password_reset',
  OTP_LOGIN: 'otp_login',
};

module.exports = { USER_ROLES, TOKEN_TYPES };