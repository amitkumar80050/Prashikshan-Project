const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const searchService = require('./search.service');

exports.globalSearch = catchAsync(async (req, res) => {
  const results = await searchService.globalSearch(req.query.q, req.user);
  sendSuccess(res, { data: results });
});

exports.advancedSearch = catchAsync(async (req, res) => {
  const { type, page, limit, sortBy, sortOrder, q, ...filters } = req.query;
  const result = await searchService.advancedSearch(type, { q, page, limit, sortBy, sortOrder, ...filters });
  sendSuccess(res, { data: result.results, meta: result.pagination });
});