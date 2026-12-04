const express = require('express');
const forumController = require('./forum.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  validateCreateQuestion,
  validateCreateAnswer,
  validateCreateComment,
  validateVote,
  validateReport,
  validateCreateThread,
  validateCreatePost,
} = require('./forum.validation');

const router = express.Router();

// All forum routes require authenticated user
router.use(authenticate);

// -------------------------------------------------------------
// Questions & Directory
// -------------------------------------------------------------
router.get('/questions', forumController.listQuestions);
router.post('/questions', validateCreateQuestion, forumController.createQuestion);
router.get('/questions/:id', forumController.getQuestion);
router.put('/questions/:id', validateCreateQuestion, forumController.updateQuestion);
router.delete('/questions/:id', forumController.deleteQuestion);
router.post('/questions/:id/vote', validateVote, forumController.voteQuestion);

// Moderation toggles on questions
router.patch('/questions/:id/pin', authorize('super_admin', 'college_admin', 'moderator'), forumController.pinQuestion);
router.patch('/questions/:id/close', authorize('super_admin', 'college_admin', 'moderator'), forumController.closeQuestion);
router.patch('/questions/:id/status', authorize('super_admin', 'college_admin', 'moderator'), forumController.updateQuestionStatus);

// -------------------------------------------------------------
// Answers
// -------------------------------------------------------------
router.post('/questions/:id/answers', validateCreateAnswer, forumController.createAnswer);
router.put('/answers/:id', validateCreateAnswer, forumController.updateAnswer);
router.delete('/answers/:id', forumController.deleteAnswer);
router.post('/answers/:id/vote', validateVote, forumController.voteAnswer);
router.patch('/answers/:id/accept', forumController.acceptAnswer);

// -------------------------------------------------------------
// Comments
// -------------------------------------------------------------
router.post('/comments', validateCreateComment, forumController.createComment);
router.delete('/comments/:id', forumController.deleteComment);

// -------------------------------------------------------------
// Reports & Moderation
// -------------------------------------------------------------
router.post('/reports', validateReport, forumController.createReport);
router.get('/moderation/reports', authorize('super_admin', 'college_admin', 'moderator'), forumController.listReports);
router.patch('/moderation/reports/:id', authorize('super_admin', 'college_admin', 'moderator'), forumController.resolveReport);
router.get('/moderation/audit-logs', authorize('super_admin', 'college_admin', 'moderator'), forumController.listAuditLogs);

// -------------------------------------------------------------
// Meta: Tags & Stats
// -------------------------------------------------------------
router.get('/tags', forumController.getTopTags);
router.get('/stats', forumController.getForumStats);

// -------------------------------------------------------------
// Legacy Thread & Post endpoints (Backward Compatibility)
// -------------------------------------------------------------
router.post('/threads', validateCreateThread, forumController.createThread);
router.get('/threads', forumController.listThreads);
router.get('/threads/:id', forumController.getThread);
router.patch('/threads/:id/pin', forumController.pinThread);
router.patch('/threads/:id/lock', forumController.lockThread);
router.post('/threads/:id/posts', validateCreatePost, forumController.addPost);
router.get('/threads/:id/posts', forumController.listPosts);
router.delete('/posts/:postId', forumController.deletePost);

module.exports = router;