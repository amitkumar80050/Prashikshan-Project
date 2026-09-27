const Bookmark = require('../../models/Bookmark');
const ApiError = require('../../shared/ApiError');

exports.add = async (userId, { targetType, targetId }) => {
  const existing = await Bookmark.findOne({ user: userId, targetType, targetId });
  if (existing) throw ApiError.conflict('Already bookmarked');

  return Bookmark.create({ user: userId, targetType, targetId });
};

exports.remove = async (userId, targetType, targetId) => {
  const bookmark = await Bookmark.findOneAndDelete({ user: userId, targetType, targetId });
  if (!bookmark) throw ApiError.notFound('Bookmark not found');
};

exports.toggle = async (userId, { targetType, targetId }) => {
  const existing = await Bookmark.findOne({ user: userId, targetType, targetId });
  if (existing) {
    await existing.deleteOne();
    return { bookmarked: false };
  }
  await Bookmark.create({ user: userId, targetType, targetId });
  return { bookmarked: true };
};

exports.listMine = async (userId, { targetType, page = 1, limit = 20 }) => {
  const query = { user: userId };
  if (targetType) query.targetType = targetType;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [bookmarks, total] = await Promise.all([
    Bookmark.find(query)
      .populate('targetId')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Bookmark.countDocuments(query),
  ]);

  return { bookmarks, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

exports.isBookmarked = async (userId, targetType, targetId) => {
  const bookmark = await Bookmark.findOne({ user: userId, targetType, targetId });
  return !!bookmark;
};