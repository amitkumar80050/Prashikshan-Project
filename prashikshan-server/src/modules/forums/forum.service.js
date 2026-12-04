const ForumQuestion = require('../../models/ForumQuestion');
const ForumAnswer = require('../../models/ForumAnswer');
const ForumComment = require('../../models/ForumComment');
const ForumVote = require('../../models/ForumVote');
const ForumReport = require('../../models/ForumReport');
const ForumAuditLog = require('../../models/ForumAuditLog');
const ForumThread = require('../../models/ForumThread');
const ForumPost = require('../../models/ForumPost');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');

const MODERATOR_ROLES = ['super_admin', 'college_admin', 'moderator'];

// -------------------------------------------------------------
// Questions
// -------------------------------------------------------------
exports.createQuestion = async (userId, { title, body, category = 'general', college = null, tags = [] }) => {
  const normalizedTags = (tags || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean);

  const question = await ForumQuestion.create({
    title: title.trim(),
    body: body.trim(),
    author: userId,
    category,
    college: college || null,
    tags: normalizedTags,
    lastActivityAt: new Date(),
  });

  return question.populate('author', 'firstName lastName email profile.avatar role');
};

exports.listQuestions = async ({
  page = 1,
  limit = 20,
  category,
  tag,
  search,
  sort = 'newest',
  college,
  author,
  status = 'active',
  userId = null,
}) => {
  const query = {};
  if (status && status !== 'all') query.status = status;
  if (category) query.category = category;
  if (college) query.college = college;
  if (author) query.author = author;
  if (tag) query.tags = String(tag).trim().toLowerCase();

  if (search && search.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    query.$or = [{ title: rx }, { body: rx }, { tags: rx }];
  }

  let sortOption = { isPinned: -1, createdAt: -1 };
  if (sort === 'votes') {
    sortOption = { isPinned: -1, votesCount: -1, createdAt: -1 };
  } else if (sort === 'unanswered') {
    query.answersCount = 0;
    sortOption = { isPinned: -1, createdAt: -1 };
  } else if (sort === 'active') {
    sortOption = { isPinned: -1, lastActivityAt: -1 };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [questions, total] = await Promise.all([
    ForumQuestion.find(query)
      .populate('author', 'firstName lastName email profile.avatar role')
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    ForumQuestion.countDocuments(query),
  ]);

  // If user is authenticated, attach their vote on each question
  let userVoteMap = {};
  if (userId && questions.length > 0) {
    const questionIds = questions.map((q) => q._id);
    const votes = await ForumVote.find({
      user: userId,
      targetType: 'question',
      targetId: { $in: questionIds },
    }).lean();

    votes.forEach((v) => {
      userVoteMap[String(v.targetId)] = v.value;
    });
  }

  const enrichedQuestions = questions.map((q) => ({
    ...q,
    currentUserVote: userVoteMap[String(q._id)] || 0,
    hasAcceptedAnswer: Boolean(q.acceptedAnswer),
  }));

  return {
    questions: enrichedQuestions,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

exports.getQuestionById = async (id, userId = null) => {
  const question = await ForumQuestion.findById(id)
    .populate('author', 'firstName lastName email profile.avatar role')
    .lean();

  if (!question || question.status === 'deleted') {
    throw ApiError.notFound('Question not found or deleted');
  }

  // Atomically increment view count
  await ForumQuestion.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } });
  question.viewsCount = (question.viewsCount || 0) + 1;

  // Retrieve answers: accepted answer first, then top voted, then oldest
  const answers = await ForumAnswer.find({ question: id, status: { $ne: 'deleted' } })
    .populate('author', 'firstName lastName email profile.avatar role')
    .sort({ isAccepted: -1, votesCount: -1, createdAt: 1 })
    .lean();

  // Retrieve comments on question & answers
  const answerIds = answers.map((a) => a._id);
  const [questionComments, answerComments, userVotes] = await Promise.all([
    ForumComment.find({ targetType: 'question', targetId: id, isDeleted: false })
      .populate('author', 'firstName lastName profile.avatar')
      .sort({ createdAt: 1 })
      .lean(),
    answerIds.length > 0
      ? ForumComment.find({ targetType: 'answer', targetId: { $in: answerIds }, isDeleted: false })
          .populate('author', 'firstName lastName profile.avatar')
          .sort({ createdAt: 1 })
          .lean()
      : [],
    userId
      ? ForumVote.find({
          user: userId,
          $or: [
            { targetType: 'question', targetId: id },
            { targetType: 'answer', targetId: { $in: answerIds } },
          ],
        }).lean()
      : [],
  ]);

  const userVoteMap = {};
  if (userVotes.length > 0) {
    userVotes.forEach((v) => {
      userVoteMap[`${v.targetType}_${String(v.targetId)}`] = v.value;
    });
  }

  // Group comments by answerId
  const commentsByAnswer = {};
  answerComments.forEach((c) => {
    const aid = String(c.targetId);
    if (!commentsByAnswer[aid]) commentsByAnswer[aid] = [];
    commentsByAnswer[aid].push(c);
  });

  const enrichedAnswers = answers.map((a) => ({
    ...a,
    currentUserVote: userVoteMap[`answer_${String(a._id)}`] || 0,
    comments: commentsByAnswer[String(a._id)] || [],
  }));

  return {
    ...question,
    currentUserVote: userVoteMap[`question_${String(question._id)}`] || 0,
    comments: questionComments,
    answers: enrichedAnswers,
  };
};

exports.updateQuestion = async (id, userId, actorRole, { title, body, category, tags }) => {
  const question = await ForumQuestion.findById(id);
  if (!question || question.status === 'deleted') throw ApiError.notFound('Question not found');

  const isOwner = String(question.author) === String(userId);
  const isModerator = MODERATOR_ROLES.includes(actorRole);

  if (!isOwner && !isModerator) {
    throw ApiError.forbidden('You are not authorized to edit this question');
  }

  if (title) question.title = title.trim();
  if (body) question.body = body.trim();
  if (category) question.category = category;
  if (tags && Array.isArray(tags)) {
    question.tags = tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
  }
  question.lastActivityAt = new Date();

  await question.save();
  return question.populate('author', 'firstName lastName email profile.avatar role');
};

exports.deleteQuestion = async (id, userId, actorRole) => {
  const question = await ForumQuestion.findById(id);
  if (!question || question.status === 'deleted') throw ApiError.notFound('Question not found');

  const isOwner = String(question.author) === String(userId);
  const isModerator = MODERATOR_ROLES.includes(actorRole);

  if (!isOwner && !isModerator) {
    throw ApiError.forbidden('You are not authorized to delete this question');
  }

  question.status = 'deleted';
  await question.save();

  if (isModerator && !isOwner) {
    await ForumAuditLog.create({
      actor: userId,
      action: 'delete_question',
      targetType: 'question',
      targetId: id,
      reason: 'Moderator deleted question',
    });
  }

  return { success: true, message: 'Question deleted successfully' };
};

// -------------------------------------------------------------
// Answers
// -------------------------------------------------------------
exports.createAnswer = async (questionId, userId, { content }) => {
  const question = await ForumQuestion.findById(questionId);
  if (!question || question.status !== 'active') {
    throw ApiError.notFound('Question not found or is inactive');
  }
  if (question.isClosed) {
    throw ApiError.badRequest('This question is closed and cannot receive new answers');
  }

  const answer = await ForumAnswer.create({
    question: questionId,
    author: userId,
    content: content.trim(),
  });

  question.answersCount += 1;
  question.lastActivityAt = new Date();
  await question.save();

  // Send notification to question author
  if (String(question.author) !== String(userId)) {
    await notificationService.create({
      recipient: question.author,
      type: 'forum_reply',
      title: 'New answer to your question',
      body: `Someone posted an answer on: "${question.title.slice(0, 80)}"`,
      link: `/forums/${questionId}`,
      priority: 'medium',
      metadata: { questionId, answerId: answer._id },
    }).catch(() => {});
  }

  return answer.populate('author', 'firstName lastName email profile.avatar role');
};

exports.updateAnswer = async (answerId, userId, actorRole, { content }) => {
  const answer = await ForumAnswer.findById(answerId);
  if (!answer || answer.status === 'deleted') throw ApiError.notFound('Answer not found');

  const isOwner = String(answer.author) === String(userId);
  const isModerator = MODERATOR_ROLES.includes(actorRole);

  if (!isOwner && !isModerator) {
    throw ApiError.forbidden('Not authorized to edit this answer');
  }

  answer.content = content.trim();
  await answer.save();
  return answer.populate('author', 'firstName lastName email profile.avatar role');
};

exports.deleteAnswer = async (answerId, userId, actorRole) => {
  const answer = await ForumAnswer.findById(answerId);
  if (!answer || answer.status === 'deleted') throw ApiError.notFound('Answer not found');

  const isOwner = String(answer.author) === String(userId);
  const isModerator = MODERATOR_ROLES.includes(actorRole);

  if (!isOwner && !isModerator) {
    throw ApiError.forbidden('Not authorized to delete this answer');
  }

  answer.status = 'deleted';
  await answer.save();

  await ForumQuestion.findByIdAndUpdate(answer.question, { $inc: { answersCount: -1 } });

  if (isModerator && !isOwner) {
    await ForumAuditLog.create({
      actor: userId,
      action: 'delete_answer',
      targetType: 'answer',
      targetId: answerId,
      reason: 'Moderator deleted answer',
    });
  }

  return { success: true, message: 'Answer deleted' };
};

exports.acceptAnswer = async (answerId, userId, actorRole) => {
  const answer = await ForumAnswer.findById(answerId);
  if (!answer || answer.status !== 'active') throw ApiError.notFound('Answer not found');

  const question = await ForumQuestion.findById(answer.question);
  if (!question) throw ApiError.notFound('Question not found');

  const isQuestionOwner = String(question.author) === String(userId);
  const isModerator = MODERATOR_ROLES.includes(actorRole);

  if (!isQuestionOwner && !isModerator) {
    throw ApiError.forbidden('Only the question author or a moderator can accept an answer');
  }

  // Toggle acceptance
  if (answer.isAccepted) {
    // Unaccept
    answer.isAccepted = false;
    await answer.save();
    question.acceptedAnswer = null;
    await question.save();
    return { accepted: false, answerId: answer._id };
  }

  // Unset any previous accepted answer on this question
  await ForumAnswer.updateMany({ question: question._id, isAccepted: true }, { isAccepted: false });

  answer.isAccepted = true;
  await answer.save();

  question.acceptedAnswer = answer._id;
  await question.save();

  // Send notification to answer author
  if (String(answer.author) !== String(userId)) {
    await notificationService.create({
      recipient: answer.author,
      type: 'forum_accepted',
      title: 'Your answer was accepted!',
      body: `Your answer on "${question.title.slice(0, 80)}" was chosen as the accepted solution.`,
      link: `/forums/${question._id}`,
      priority: 'high',
      metadata: { questionId: question._id, answerId: answer._id },
    }).catch(() => {});
  }

  return { accepted: true, answerId: answer._id };
};

// -------------------------------------------------------------
// Voting (Strictly Idempotent)
// -------------------------------------------------------------
async function executeIdempotentVote(targetModel, targetType, targetId, userId, targetValue) {
  const item = await targetModel.findById(targetId);
  if (!item || item.status === 'deleted') throw ApiError.notFound(`${targetType} not found`);

  const existingVote = await ForumVote.findOne({
    user: userId,
    targetType,
    targetId,
  });

  const oldValue = existingVote ? existingVote.value : 0;
  const newValue = targetValue; // 1, -1, or 0

  // Idempotent: already has this exact vote state -> return current numbers without changes
  if (oldValue === newValue) {
    return {
      votesCount: item.votesCount,
      upvotesCount: item.upvotesCount,
      downvotesCount: item.downvotesCount,
      userVote: newValue,
      idempotent: true,
    };
  }

  // Calculate delta
  const netDelta = newValue - oldValue;
  const upDelta = (newValue === 1 ? 1 : 0) - (oldValue === 1 ? 1 : 0);
  const downDelta = (newValue === -1 ? 1 : 0) - (oldValue === -1 ? 1 : 0);

  // Update Vote record
  if (newValue === 0) {
    if (existingVote) await ForumVote.findByIdAndDelete(existingVote._id);
  } else if (existingVote) {
    existingVote.value = newValue;
    await existingVote.save();
  } else {
    await ForumVote.create({
      user: userId,
      targetType,
      targetId,
      value: newValue,
    });
  }

  // Update Target Item with exact deltas
  const updatedItem = await targetModel.findByIdAndUpdate(
    targetId,
    {
      $inc: {
        votesCount: netDelta,
        upvotesCount: upDelta,
        downvotesCount: downDelta,
      },
    },
    { new: true }
  );

  return {
    votesCount: updatedItem.votesCount,
    upvotesCount: updatedItem.upvotesCount,
    downvotesCount: updatedItem.downvotesCount,
    userVote: newValue,
    idempotent: false,
  };
}

exports.voteQuestion = async (questionId, userId, voteValue) => {
  return executeIdempotentVote(ForumQuestion, 'question', questionId, userId, voteValue);
};

exports.voteAnswer = async (answerId, userId, voteValue) => {
  return executeIdempotentVote(ForumAnswer, 'answer', answerId, userId, voteValue);
};

// -------------------------------------------------------------
// Comments
// -------------------------------------------------------------
exports.createComment = async (userId, { targetType, targetId, content }) => {
  if (targetType === 'question') {
    const q = await ForumQuestion.findById(targetId);
    if (!q || q.status === 'deleted') throw ApiError.notFound('Question not found');
  } else if (targetType === 'answer') {
    const a = await ForumAnswer.findById(targetId);
    if (!a || a.status === 'deleted') throw ApiError.notFound('Answer not found');
  }

  const comment = await ForumComment.create({
    author: userId,
    targetType,
    targetId,
    content: content.trim(),
  });

  return comment.populate('author', 'firstName lastName profile.avatar');
};

exports.deleteComment = async (commentId, userId, actorRole) => {
  const comment = await ForumComment.findById(commentId);
  if (!comment || comment.isDeleted) throw ApiError.notFound('Comment not found');

  const isOwner = String(comment.author) === String(userId);
  const isModerator = MODERATOR_ROLES.includes(actorRole);

  if (!isOwner && !isModerator) {
    throw ApiError.forbidden('Not authorized to delete this comment');
  }

  comment.isDeleted = true;
  await comment.save();

  if (isModerator && !isOwner) {
    await ForumAuditLog.create({
      actor: userId,
      action: 'delete_comment',
      targetType: 'comment',
      targetId: commentId,
      reason: 'Moderator deleted comment',
    });
  }

  return { success: true, message: 'Comment deleted' };
};

// -------------------------------------------------------------
// Reports
// -------------------------------------------------------------
exports.createReport = async (userId, { targetType, targetId, reason, description = '' }) => {
  if (targetType === 'question') {
    const item = await ForumQuestion.findById(targetId);
    if (!item) throw ApiError.notFound('Question not found');
  } else if (targetType === 'answer') {
    const item = await ForumAnswer.findById(targetId);
    if (!item) throw ApiError.notFound('Answer not found');
  } else if (targetType === 'comment') {
    const item = await ForumComment.findById(targetId);
    if (!item) throw ApiError.notFound('Comment not found');
  }

  const report = await ForumReport.create({
    reporter: userId,
    targetType,
    targetId,
    reason,
    description: description.trim(),
    status: 'pending',
  });

  return report.populate('reporter', 'firstName lastName email profile.avatar');
};

exports.listReports = async (actorRole, { status = 'pending', page = 1, limit = 20 }) => {
  if (!MODERATOR_ROLES.includes(actorRole)) {
    throw ApiError.forbidden('Moderator privileges required');
  }

  const query = {};
  if (status && status !== 'all') query.status = status;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [reports, total] = await Promise.all([
    ForumReport.find(query)
      .populate('reporter', 'firstName lastName email profile.avatar')
      .populate('resolvedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    ForumReport.countDocuments(query),
  ]);

  // Fetch summaries of targets
  const enrichedReports = await Promise.all(
    reports.map(async (rep) => {
      let targetPreview = null;
      try {
        if (rep.targetType === 'question') {
          const q = await ForumQuestion.findById(rep.targetId).select('title body author status').lean();
          targetPreview = q ? { title: q.title, body: q.body, status: q.status } : null;
        } else if (rep.targetType === 'answer') {
          const a = await ForumAnswer.findById(rep.targetId).select('content author status question').lean();
          targetPreview = a ? { content: a.content, status: a.status, questionId: a.question } : null;
        } else if (rep.targetType === 'comment') {
          const c = await ForumComment.findById(rep.targetId).select('content author isDeleted').lean();
          targetPreview = c ? { content: c.content, isDeleted: c.isDeleted } : null;
        }
      } catch (err) {
        targetPreview = null;
      }
      return { ...rep, targetPreview };
    })
  );

  return {
    reports: enrichedReports,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

exports.resolveReport = async (reportId, actor, { status = 'resolved', resolutionNote = '', actionTaken = null }) => {
  if (!MODERATOR_ROLES.includes(actor.role)) {
    throw ApiError.forbidden('Moderator privileges required');
  }

  const report = await ForumReport.findById(reportId);
  if (!report) throw ApiError.notFound('Report not found');

  report.status = status;
  report.resolvedBy = actor.id;
  report.resolutionNote = resolutionNote.trim();
  report.resolvedAt = new Date();
  await report.save();

  // If moderator took an action on the reported item (e.g., hide or delete)
  if (actionTaken === 'hide_content') {
    if (report.targetType === 'question') {
      await ForumQuestion.findByIdAndUpdate(report.targetId, { status: 'hidden' });
    } else if (report.targetType === 'answer') {
      await ForumAnswer.findByIdAndUpdate(report.targetId, { status: 'hidden' });
    } else if (report.targetType === 'comment') {
      await ForumComment.findByIdAndUpdate(report.targetId, { isDeleted: true });
    }
  }

  // Audited in ForumAuditLog (Acceptance criteria)
  await ForumAuditLog.create({
    actor: actor.id,
    action: status === 'resolved' ? 'resolve_report' : 'dismiss_report',
    targetType: report.targetType,
    targetId: report.targetId,
    reason: resolutionNote || `Report ${status}`,
    details: { reportId: report._id, actionTaken },
  });

  return report;
};

// -------------------------------------------------------------
// Moderation Actions (Audited)
// -------------------------------------------------------------
exports.pinQuestion = async (id, actor, { reason = '' } = {}) => {
  if (!MODERATOR_ROLES.includes(actor.role)) throw ApiError.forbidden('Moderator privileges required');

  const question = await ForumQuestion.findById(id);
  if (!question) throw ApiError.notFound('Question not found');

  question.isPinned = !question.isPinned;
  await question.save();

  await ForumAuditLog.create({
    actor: actor.id,
    action: question.isPinned ? 'pin_question' : 'unpin_question',
    targetType: 'question',
    targetId: id,
    reason: reason || (question.isPinned ? 'Pinned question' : 'Unpinned question'),
  });

  return question;
};

exports.closeQuestion = async (id, actor, { reason = '' } = {}) => {
  if (!MODERATOR_ROLES.includes(actor.role)) throw ApiError.forbidden('Moderator privileges required');

  const question = await ForumQuestion.findById(id);
  if (!question) throw ApiError.notFound('Question not found');

  question.isClosed = !question.isClosed;
  await question.save();

  await ForumAuditLog.create({
    actor: actor.id,
    action: question.isClosed ? 'close_question' : 'reopen_question',
    targetType: 'question',
    targetId: id,
    reason: reason || (question.isClosed ? 'Closed question' : 'Reopened question'),
  });

  return question;
};

exports.updateQuestionStatus = async (id, actor, { status, reason = '' }) => {
  if (!MODERATOR_ROLES.includes(actor.role)) throw ApiError.forbidden('Moderator privileges required');

  const question = await ForumQuestion.findById(id);
  if (!question) throw ApiError.notFound('Question not found');

  const oldStatus = question.status;
  question.status = status;
  await question.save();

  await ForumAuditLog.create({
    actor: actor.id,
    action: status === 'hidden' ? 'hide_question' : 'restore_question',
    targetType: 'question',
    targetId: id,
    reason: reason || `Changed question status from ${oldStatus} to ${status}`,
  });

  return question;
};

exports.listAuditLogs = async (actorRole, { page = 1, limit = 20 }) => {
  if (!MODERATOR_ROLES.includes(actorRole)) {
    throw ApiError.forbidden('Moderator privileges required');
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [logs, total] = await Promise.all([
    ForumAuditLog.find()
      .populate('actor', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    ForumAuditLog.countDocuments(),
  ]);

  return {
    logs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

// -------------------------------------------------------------
// Tags & Forum Stats
// -------------------------------------------------------------
exports.getTopTags = async () => {
  const tags = await ForumQuestion.aggregate([
    { $match: { status: 'active' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 25 },
    { $project: { _id: 0, tag: '$_id', count: 1 } },
  ]);

  return tags;
};

exports.getForumStats = async () => {
  const [totalQuestions, answeredQuestions, totalAnswers, activeToday] = await Promise.all([
    ForumQuestion.countDocuments({ status: 'active' }),
    ForumQuestion.countDocuments({ status: 'active', answersCount: { $gt: 0 } }),
    ForumAnswer.countDocuments({ status: 'active' }),
    ForumQuestion.countDocuments({
      status: 'active',
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }),
  ]);

  return {
    totalQuestions,
    answeredQuestions,
    totalAnswers,
    activeToday,
    solvedRate: totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0,
  };
};

// -------------------------------------------------------------
// Legacy Thread & Post support (Backward Compatibility)
// -------------------------------------------------------------
exports.createThread = async (userId, { title, body, category, college, tags }) => {
  return exports.createQuestion(userId, { title, body, category, college, tags });
};

exports.listThreads = async (params) => {
  const result = await exports.listQuestions(params);
  return { threads: result.questions, pagination: result.pagination };
};

exports.getThread = async (id) => {
  return exports.getQuestionById(id);
};

exports.pinThread = async (id, actor) => {
  return exports.pinQuestion(id, actor);
};

exports.lockThread = async (id, actor) => {
  return exports.closeQuestion(id, actor);
};

exports.addPost = async (threadId, userId, { content, parentPost }) => {
  return exports.createAnswer(threadId, userId, { content });
};

exports.listPosts = async (threadId) => {
  return ForumAnswer.find({ question: threadId, status: { $ne: 'deleted' } })
    .populate('author', 'firstName lastName profile.avatar')
    .sort({ createdAt: 1 });
};

exports.deletePost = async (postId, actor) => {
  return exports.deleteAnswer(postId, actor.id, actor.role);
};