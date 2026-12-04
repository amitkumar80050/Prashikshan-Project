const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const interviewService = require('./interview.service');

exports.scheduleInterview = catchAsync(async (req, res) => {
  const interview = await interviewService.scheduleInterview(req.body, req.user.id, req.tenantFilter, req.user);
  sendSuccess(res, { statusCode: 201, message: 'Interview scheduled', data: interview });
});

exports.listForTarget = catchAsync(async (req, res) => {
  const interviews = await interviewService.listForTarget(req.params.targetType, req.params.targetId, req.user, req.tenantFilter);
  sendSuccess(res, { message: 'Interviews list', data: interviews });
});

exports.updateFeedback = catchAsync(async (req, res) => {
  const interview = await interviewService.updateFeedback(req.params.interviewId, req.body, req.user, req.tenantFilter);
  sendSuccess(res, { message: 'Interview updated', data: interview });
});

exports.listUpcoming = catchAsync(async (req, res) => {
  const interviews = await interviewService.listUpcomingForInterviewer(req.user.id);
  sendSuccess(res, { message: 'Upcoming interviews', data: interviews });
});