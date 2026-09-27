const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const bookmarkService = require('./bookmark.service');

exports.add = catchAsync(async (req, res) => {
  const bookmark = await bookmarkService.add(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Bookmarked', data: bookmark });
});

exports.remove = catchAsync(async (req, res) => {
  await bookmarkService.remove(req.user._id.toString(), req.params.targetType, req.params.targetId);
  sendSuccess(res, { message: 'Bookmark removed' });
});

exports.toggle = catchAsync(async (req, res) => {
  const result = await bookmarkService.toggle(req.user._id.toString(), req.body);
  sendSuccess(res, { message: result.bookmarked ? 'Bookmarked' : 'Bookmark removed', data: result });
});

exports.listMine = catchAsync(async (req, res) => {
  const result = await bookmarkService.listMine(req.user._id.toString(), req.query);
  sendSuccess(res, { data: result.bookmarks, meta: result.pagination });
});