const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const forumService = require('./forum.service');

exports.createThread = catchAsync(async (req, res) => {
  const thread = await forumService.createThread(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Thread created', data: thread });
});

exports.listThreads = catchAsync(async (req, res) => {
  const result = await forumService.listThreads(req.query);
  sendSuccess(res, { message: 'Threads retrieved', data: result.threads, meta: result.pagination });
});

exports.getThread = catchAsync(async (req, res) => {
  const thread = await forumService.getThread(req.params.id);
  sendSuccess(res, { data: thread });
});

exports.pinThread = catchAsync(async (req, res) => {
  const thread = await forumService.pinThread(req.params.id, req.user);
  sendSuccess(res, { message: 'Thread pinned', data: thread });
});

exports.lockThread = catchAsync(async (req, res) => {
  const thread = await forumService.lockThread(req.params.id, req.user);
  sendSuccess(res, { message: 'Thread locked', data: thread });
});

exports.addPost = catchAsync(async (req, res) => {
  const post = await forumService.addPost(req.params.id, req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Reply posted', data: post });
});

exports.listPosts = catchAsync(async (req, res) => {
  const posts = await forumService.listPosts(req.params.id);
  sendSuccess(res, { data: posts });
});

exports.deletePost = catchAsync(async (req, res) => {
  await forumService.deletePost(req.params.postId, req.user);
  sendSuccess(res, { message: 'Post deleted' });
});