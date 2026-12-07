const catchAsync = require('../../shared/catchAsync');
const ApiResponse = require('../../shared/apiResponse');
const searchService = require('./search.service');

exports.search = catchAsync(async (req, res) => {
  const { q, type, page, limit, sort, category, location } = req.query;
  const result = await searchService.search(q, req.user, {
    type,
    page,
    limit,
    sort,
    category,
    location,
  });

  return ApiResponse.ok(res, result.results, 'Search results retrieved', {
    ...result.pagination,
    counts: result.counts,
  });
});

exports.getSuggestions = catchAsync(async (req, res) => {
  const { q } = req.query;
  const result = await searchService.getSuggestions(q, req.user);
  return ApiResponse.ok(res, result.suggestions, 'Suggestions retrieved');
});

exports.getRecentSearches = catchAsync(async (req, res) => {
  const recent = await searchService.getRecentSearches(req.user.id);
  return ApiResponse.ok(res, recent, 'Recent searches retrieved');
});

exports.clearRecentSearches = catchAsync(async (req, res) => {
  await searchService.clearRecentSearches(req.user.id);
  return ApiResponse.ok(res, null, 'Recent searches cleared');
});

// Legacy support
exports.globalSearch = catchAsync(async (req, res) => {
  const results = await searchService.globalSearch(req.query.q, req.user);
  return ApiResponse.ok(res, results, 'Global search retrieved');
});

exports.advancedSearch = catchAsync(async (req, res) => {
  const { type, page, limit, sortBy, sortOrder, q, ...filters } = req.query;
  const result = await searchService.advancedSearch(type, {
    q,
    page,
    limit,
    sortBy,
    sortOrder,
    ...filters,
  });
  return ApiResponse.ok(res, result.results, 'Advanced search retrieved', result.pagination);
});