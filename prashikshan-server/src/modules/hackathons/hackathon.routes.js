const express = require('express');
const hackathonController = require('./hackathon.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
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

// Public & optionally authenticated
router.get('/', optionalAuthenticate, hackathonController.listHackathons);
router.get('/:id', optionalAuthenticate, hackathonController.getHackathonById);
router.get('/:id/problems', hackathonController.listProblemStatements);
router.get('/:id/leaderboard', optionalAuthenticate, hackathonController.getLeaderboard);

// Organizer Hackathon Creation
router.post(
  '/',
  authenticate,
  authorize('super_admin', 'college_admin', 'company_hr', 'trainer', 'mentor'),
  hackathonController.createHackathon
);

router.put('/:id', authenticate, hackathonController.updateHackathon);
router.patch('/:id', authenticate, hackathonController.updateHackathon);
router.post('/:id/judges', authenticate, hackathonController.assignJudges);

// Problem Statements
router.post('/:id/problems', authenticate, hackathonController.createProblemStatement);
router.put('/:id/problems/:problemId', authenticate, hackathonController.updateProblemStatement);
router.delete('/:id/problems/:problemId', authenticate, hackathonController.deleteProblemStatement);

// Teams
router.post('/:id/teams', authenticate, hackathonController.createTeam);
router.post('/:id/teams/join', authenticate, hackathonController.joinTeam);
router.get('/:id/my-team', authenticate, hackathonController.getMyTeam);
router.get('/:id/teams/:teamId', authenticate, hackathonController.getTeamById);
router.patch('/:id/teams/:teamId/problem', authenticate, hackathonController.selectProblemStatement);

// Submissions (Deadline locked)
router.post('/:id/submissions', authenticate, hackathonController.createOrUpdateSubmission);
router.get('/:id/submissions', authenticate, hackathonController.listSubmissions);

// Judging & Evaluation
router.post('/:id/submissions/:submissionId/evaluate', authenticate, hackathonController.submitJudgeEvaluation);
router.get('/:id/submissions/:submissionId/evaluations', authenticate, hackathonController.getJudgeEvaluationsForSubmission);

// Results & Certificates
router.post('/:id/results/publish', authenticate, hackathonController.publishResults);
router.post('/:id/certificates/issue', authenticate, hackathonController.issueHackathonCertificates);

module.exports = router;
