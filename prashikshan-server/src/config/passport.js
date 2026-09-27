import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';
import { USER_ROLES } from '../utils/constants.js';
import { logger } from '../utils/logger.js';

export function configurePassport() {
  // --- JWT strategy: validates the access token on every protected request ---
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: process.env.JWT_ACCESS_SECRET
      },
      async (payload, done) => {
        try {
          const user = await User.findById(payload.sub);
          if (!user || !user.isActive) {
            return done(null, false, { message: 'User not found or inactive' });
          }
          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );

  // --- Google OAuth strategy: only registered if credentials are present ---
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/v1/auth/google/callback'
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;

            let user = await User.findOne({
              $or: [
                { 'authProviders.provider': 'google', 'authProviders.providerId': profile.id },
                ...(email ? [{ email }] : [])
              ]
            });

            if (!user) {
              user = await User.create({
                email,
                firstName: profile.name?.givenName || profile.displayName || 'User',
                lastName: profile.name?.familyName || '',
                role: USER_ROLES.STUDENT, // default; should be finalized during onboarding flow
                isEmailVerified: true,
                authProviders: [{ provider: 'google', providerId: profile.id }],
                profile: { avatar: profile.photos?.[0]?.value }
              });
            } else if (!user.authProviders.some((p) => p.provider === 'google')) {
              user.authProviders.push({ provider: 'google', providerId: profile.id });
              await user.save();
            }

            return done(null, user);
          } catch (err) {
            return done(err, null);
          }
        }
      )
    );
  } else {
    logger.warn('Google OAuth credentials are missing; Google login is disabled.');
  }
}

export default configurePassport;