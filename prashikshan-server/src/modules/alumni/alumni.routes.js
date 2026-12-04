const express = require('express');
const alumniController = require('./alumni.controller');
const authenticate = require('../../middlewares/auth');
const { verifyAccessToken } = require('../../utils/jwt');
const User = require('../../models/User');

const router = express.Router();

async function optionalAuthenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme === 'Bearer' && token) {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (e) {
    // proceed without user
  }
  return next();
}

// Directory & Profiles
router.get('/directory', optionalAuthenticate, (req, res, next) =>
  alumniController.getDirectory(req, res, next)
);
router.get('/me', authenticate, (req, res, next) =>
  alumniController.getMyProfile(req, res, next)
);
router.put('/me', authenticate, (req, res, next) =>
  alumniController.updateMyProfile(req, res, next)
);
router.get('/profiles/:id', optionalAuthenticate, (req, res, next) =>
  alumniController.getProfileById(req, res, next)
);

// Connections
router.post('/connections', authenticate, (req, res, next) =>
  alumniController.sendConnectionRequest(req, res, next)
);
router.get('/connections', authenticate, (req, res, next) =>
  alumniController.getMyConnections(req, res, next)
);
router.patch('/connections/:id', authenticate, (req, res, next) =>
  alumniController.respondConnectionRequest(req, res, next)
);
router.delete('/connections/:id', authenticate, (req, res, next) =>
  alumniController.removeConnection(req, res, next)
);

// Job Referrals
router.post('/referrals', authenticate, (req, res, next) =>
  alumniController.createReferralPosting(req, res, next)
);
router.get('/referrals', optionalAuthenticate, (req, res, next) =>
  alumniController.getReferrals(req, res, next)
);
router.get('/referrals/my-requests', authenticate, (req, res, next) =>
  alumniController.getMyReferralRequests(req, res, next)
);
router.get('/referrals/my-postings', authenticate, (req, res, next) =>
  alumniController.getMyReferralPostings(req, res, next)
);
router.post('/referrals/:id/apply', authenticate, (req, res, next) =>
  alumniController.applyForReferral(req, res, next)
);
router.get('/referrals/:id/applicants', authenticate, (req, res, next) =>
  alumniController.getReferralApplicants(req, res, next)
);
router.patch('/referrals/requests/:requestId', authenticate, (req, res, next) =>
  alumniController.updateReferralApplicantStatus(req, res, next)
);

// Stories & Insights
router.get('/stories', optionalAuthenticate, (req, res, next) =>
  alumniController.getStories(req, res, next)
);
router.post('/stories', authenticate, (req, res, next) =>
  alumniController.createStory(req, res, next)
);
router.post('/stories/:id/like', authenticate, (req, res, next) =>
  alumniController.toggleStoryLike(req, res, next)
);

module.exports = router;
