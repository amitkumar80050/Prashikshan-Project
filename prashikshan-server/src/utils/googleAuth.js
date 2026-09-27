const logger = require('../config/logger');
const ApiError = require('../shared/ApiError');

async function verifyGoogleIdToken(idToken) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw ApiError.badRequest('Google login is not configured on this server.');
  }

  let OAuth2Client;
  try {
    // eslint-disable-next-line global-require
    ({ OAuth2Client } = require('google-auth-library'));
  } catch (err) {
    logger.error('google-auth-library is not installed. Run "npm install google-auth-library".');
    throw ApiError.internal('Google login is temporarily unavailable.');
  }

  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  let ticket;
  try {
    ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch (err) {
    throw ApiError.unauthorized('Invalid Google token.');
  }

  const payload = ticket.getPayload();
  return {
    googleId: payload.sub,
    email: payload.email,
    firstName: payload.given_name || payload.name || 'User',
    lastName: payload.family_name || '',
    avatar: payload.picture,
    emailVerified: payload.email_verified,
  };
}

module.exports = { verifyGoogleIdToken };