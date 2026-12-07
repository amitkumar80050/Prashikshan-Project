const forumService = require('./forum.service');
const ApiResponse = require('../../shared/apiResponse');

// -------------------------------------------------------------
// Questions
// -------------------------------------------------------------
exports.createQuestion = async (req, res, next) => {
  try {
    const { title, body, category, college, tags } = req.body;
    const question = await forumService.createQuestion(req.user.id, {
      title,
      body,
      category,
      college,
      tags,
    });
    return ApiResponse.created(res, question, 'Question posted successfully');
  } catch (err) {
    next(err);
  }
};

exports.listQuestions = async (req, res, next) => {
  try {
    const { page, limit, category, tag, search, sort, college, author, status } = req.query;
    const userId = req.user ? req.user.id : null;
    const result = await forumService.listQuestions({
      page,
      limit,
      category,
      tag,
      search,
      sort,
      college,
      author,
      status,
      userId,
    });
    return ApiResponse.ok(res, result.questions, 'Questions retrieved', result.pagination);
  } catch (err) {
    next(err);
  }
};

exports.getQuestion = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const question = await forumService.getQuestionById(req.params.id, userId);
    return ApiResponse.ok(res, question, 'Question details retrieved');
  } catch (err) {
    next(err);
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    const { title, body, category, tags } = req.body;
    const question = await forumService.updateQuestion(
      req.params.id,
      req.user.id,
      req.user.role,
      { title, body, category, tags }
    );
    return ApiResponse.ok(res, question, 'Question updated successfully');
  } catch (err) {
    next(err);
  }
};

exports.deleteQuestion = async (req, res, next) => {
  try {
    const result = await forumService.deleteQuestion(req.params.id, req.user.id, req.user.role);
    return ApiResponse.ok(res, result, 'Question deleted');
  } catch (err) {
    next(err);
  }
};

exports.voteQuestion = async (req, res, next) => {
  try {
    const voteValue = req.normalizedVoteValue !== undefined ? req.normalizedVoteValue : req.body.value;
    const result = await forumService.voteQuestion(req.params.id, req.user.id, voteValue);
    return ApiResponse.ok(res, result, 'Vote recorded');
  } catch (err) {
    next(err);
  }
};

exports.pinQuestion = async (req, res, next) => {
  try {
    const { reason } = req.body || {};
    const question = await forumService.pinQuestion(req.params.id, req.user, { reason });
    return ApiResponse.ok(res, question, question.isPinned ? 'Question pinned' : 'Question unpinned');
  } catch (err) {
    next(err);
  }
};

exports.closeQuestion = async (req, res, next) => {
  try {
    const { reason } = req.body || {};
    const question = await forumService.closeQuestion(req.params.id, req.user, { reason });
    return ApiResponse.ok(res, question, question.isClosed ? 'Question closed' : 'Question reopened');
  } catch (err) {
    next(err);
  }
};

exports.updateQuestionStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    const question = await forumService.updateQuestionStatus(req.params.id, req.user, { status, reason });
    return ApiResponse.ok(res, question, `Question status set to ${status}`);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// Answers
// -------------------------------------------------------------
exports.createAnswer = async (req, res, next) => {
  try {
    const { content } = req.body;
    const answer = await forumService.createAnswer(req.params.id, req.user.id, { content });
    return ApiResponse.created(res, answer, 'Answer posted successfully');
  } catch (err) {
    next(err);
  }
};

exports.updateAnswer = async (req, res, next) => {
  try {
    const { content } = req.body;
    const answer = await forumService.updateAnswer(req.params.id, req.user.id, req.user.role, { content });
    return ApiResponse.ok(res, answer, 'Answer updated');
  } catch (err) {
    next(err);
  }
};

exports.deleteAnswer = async (req, res, next) => {
  try {
    const result = await forumService.deleteAnswer(req.params.id, req.user.id, req.user.role);
    return ApiResponse.ok(res, result, 'Answer deleted');
  } catch (err) {
    next(err);
  }
};

exports.voteAnswer = async (req, res, next) => {
  try {
    const voteValue = req.normalizedVoteValue !== undefined ? req.normalizedVoteValue : req.body.value;
    const result = await forumService.voteAnswer(req.params.id, req.user.id, voteValue);
    return ApiResponse.ok(res, result, 'Vote recorded');
  } catch (err) {
    next(err);
  }
};

exports.acceptAnswer = async (req, res, next) => {
  try {
    const result = await forumService.acceptAnswer(req.params.id, req.user.id, req.user.role);
    return ApiResponse.ok(res, result, result.accepted ? 'Answer accepted as solution' : 'Answer unaccepted');
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// Comments
// -------------------------------------------------------------
exports.createComment = async (req, res, next) => {
  try {
    const { targetType, targetId, content } = req.body;
    const comment = await forumService.createComment(req.user.id, { targetType, targetId, content });
    return ApiResponse.created(res, comment, 'Comment added');
  } catch (err) {
    next(err);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const result = await forumService.deleteComment(req.params.id, req.user.id, req.user.role);
    return ApiResponse.ok(res, result, 'Comment deleted');
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// Reports & Moderation
// -------------------------------------------------------------
exports.createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason, description } = req.body;
    const report = await forumService.createReport(req.user.id, {
      targetType,
      targetId,
      reason,
      description,
    });
    return ApiResponse.created(res, report, 'Report submitted for review');
  } catch (err) {
    next(err);
  }
};

exports.listReports = async (req, res, next) => {
  try {
    const { status, page, limit } = req.query;
    const result = await forumService.listReports(req.user.role, { status, page, limit });
    return ApiResponse.ok(res, result.reports, 'Reports retrieved', result.pagination);
  } catch (err) {
    next(err);
  }
};

exports.resolveReport = async (req, res, next) => {
  try {
    const { status, resolutionNote, actionTaken } = req.body;
    const report = await forumService.resolveReport(req.params.id, req.user, {
      status,
      resolutionNote,
      actionTaken,
    });
    return ApiResponse.ok(res, report, `Report marked as ${status}`);
  } catch (err) {
    next(err);
  }
};

exports.listAuditLogs = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await forumService.listAuditLogs(req.user.role, { page, limit });
    return ApiResponse.ok(res, result.logs, 'Audit logs retrieved', result.pagination);
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// Tags & Forum Stats
// -------------------------------------------------------------
exports.getTopTags = async (req, res, next) => {
  try {
    const tags = await forumService.getTopTags();
    return ApiResponse.ok(res, tags, 'Tags retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getForumStats = async (req, res, next) => {
  try {
    const stats = await forumService.getForumStats();
    return ApiResponse.ok(res, stats, 'Forum statistics retrieved');
  } catch (err) {
    next(err);
  }
};

// -------------------------------------------------------------
// Legacy Thread & Post support
// -------------------------------------------------------------
exports.createThread = async (req, res, next) => {
  try {
    const { title, body, category, college, tags } = req.body;
    const thread = await forumService.createThread(req.user.id, { title, body, category, college, tags });
    return ApiResponse.created(res, thread, 'Thread created');
  } catch (err) {
    next(err);
  }
};

exports.listThreads = async (req, res, next) => {
  try {
    const { page, limit, category, college, search } = req.query;
    const result = await forumService.listThreads({ page, limit, category, college, search });
    return ApiResponse.ok(res, result.threads, 'Threads retrieved', result.pagination);
  } catch (err) {
    next(err);
  }
};

exports.getThread = async (req, res, next) => {
  try {
    const thread = await forumService.getThread(req.params.id);
    return ApiResponse.ok(res, thread, 'Thread retrieved');
  } catch (err) {
    next(err);
  }
};

exports.pinThread = async (req, res, next) => {
  try {
    const thread = await forumService.pinThread(req.params.id, req.user);
    return ApiResponse.ok(res, thread, 'Thread pinned');
  } catch (err) {
    next(err);
  }
};

exports.lockThread = async (req, res, next) => {
  try {
    const thread = await forumService.lockThread(req.params.id, req.user);
    return ApiResponse.ok(res, thread, 'Thread locked');
  } catch (err) {
    next(err);
  }
};

exports.addPost = async (req, res, next) => {
  try {
    const { content, parentPost } = req.body;
    const post = await forumService.addPost(req.params.id, req.user.id, { content, parentPost });
    return ApiResponse.created(res, post, 'Post added');
  } catch (err) {
    next(err);
  }
};

exports.listPosts = async (req, res, next) => {
  try {
    const posts = await forumService.listPosts(req.params.id);
    return ApiResponse.ok(res, posts, 'Posts retrieved');
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    await forumService.deletePost(req.params.postId, req.user);
    return ApiResponse.noContent(res);
  } catch (err) {
    next(err);
  }
};