const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const translationService = require('./translation.service');

exports.translate = catchAsync(async (req, res) => {
  const translations = await translationService.translateTexts(req.body || {});
  sendSuccess(res, { data: { translations } });
});
