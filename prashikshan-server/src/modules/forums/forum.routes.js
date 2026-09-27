const express = require('express');
const forumController = require('./forum.controller');
const authenticate = require('../../middlewares/auth');
const { validateCreateThread, validateCreatePost } = require('./forum.validation');

const router = express.Router();

router.use(authenticate);

router.post('/threads', validateCreateThread, forumController.createThread);
router.get('/threads', forumController.listThreads);
router.get('/threads/:id', forumController.getThread);
router.patch('/threads/:id/pin', forumController.pinThread);
router.patch('/threads/:id/lock', forumController.lockThread);

router.post('/threads/:id/posts', validateCreatePost, forumController.addPost);
router.get('/threads/:id/posts', forumController.listPosts);
router.delete('/posts/:postId', forumController.deletePost);

module.exports = router;