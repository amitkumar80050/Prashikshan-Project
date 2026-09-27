const ForumThread = require('../../models/ForumThread');
const ForumPost = require('../../models/ForumPost');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');

exports.createThread = async (userId, { title, body, category, college, tags }) => {
  return ForumThread.create({ title, body, author: userId, category, college, tags });
};

exports.listThreads = async ({ page = 1, limit = 20, category, college, search }) => {
  const query = {};
  if (category) query.category = category;
  if (college) query.college = college;
  if (search) query.title = new RegExp(search, 'i');

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [threads, total] = await Promise.all([
    ForumThread.find(query)
      .populate('author', 'firstName lastName profile.avatar')
      .sort({ isPinned: -1, lastActivityAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    ForumThread.countDocuments(query),
  ]);

  return { threads, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

exports.getThread = async (id) => {
  const thread = await ForumThread.findById(id).populate('author', 'firstName lastName profile.avatar');
  if (!thread) throw ApiError.notFound('Thread not found');
  return thread;
};

exports.pinThread = async (id, actor) => {
  if (!['super_admin', 'college_admin'].includes(actor.role)) throw ApiError.forbidden('Not authorized to pin threads');
  const thread = await ForumThread.findByIdAndUpdate(id, { isPinned: true }, { new: true });
  if (!thread) throw ApiError.notFound('Thread not found');
  return thread;
};

exports.lockThread = async (id, actor) => {
  if (!['super_admin', 'college_admin'].includes(actor.role)) throw ApiError.forbidden('Not authorized to lock threads');
  const thread = await ForumThread.findByIdAndUpdate(id, { isLocked: true }, { new: true });
  if (!thread) throw ApiError.notFound('Thread not found');
  return thread;
};

exports.addPost = async (threadId, userId, { content, parentPost }) => {
  const thread = await ForumThread.findById(threadId);
  if (!thread) throw ApiError.notFound('Thread not found');
  if (thread.isLocked) throw ApiError.forbidden('This thread is locked');

  const post = await ForumPost.create({ thread: threadId, author: userId, content, parentPost });

  thread.postCount += 1;
  thread.lastActivityAt = new Date();
  await thread.save();

  if (String(thread.author) !== String(userId)) {
    await notificationService.create({
      recipient: thread.author,
      type: 'forum_reply',
      title: 'New reply to your thread',
      body: `${thread.title}`,
      link: `/forums/${threadId}`,
    });
  }

  return post.populate('author', 'firstName lastName profile.avatar');
};

exports.listPosts = async (threadId) => {
  return ForumPost.find({ thread: threadId, isDeleted: false })
    .populate('author', 'firstName lastName profile.avatar')
    .sort({ createdAt: 1 });
};

exports.deletePost = async (postId, actor) => {
  const post = await ForumPost.findById(postId);
  if (!post) throw ApiError.notFound('Post not found');
  if (String(post.author) !== String(actor.id) && !['super_admin', 'college_admin'].includes(actor.role)) {
    throw ApiError.forbidden('Not authorized to delete this post');
  }
  post.isDeleted = true;
  await post.save();
};