const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const recommendationService = require('./recommendation.service');

exports.forStudent = catchAsync(async (req, res) => {
  const recommendations = await recommendationService.recommendedInternships(req.user._id.toString(), req.query.limit);
  sendSuccess(res, { data: recommendations });
});

exports.similarInternships = catchAsync(async (req, res) => {
  const results = await recommendationService.similarInternships(req.params.id, req.query.limit);
  sendSuccess(res, { data: results });
});