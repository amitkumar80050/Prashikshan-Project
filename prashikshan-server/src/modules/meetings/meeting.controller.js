const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const meetingService = require('./meeting.service');

exports.schedule = catchAsync(async (req, res) => {
  const meeting = await meetingService.schedule(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Meeting scheduled', data: meeting });
});

exports.listMine = catchAsync(async (req, res) => {
  const meetings = await meetingService.listMine(req.user._id.toString());
  sendSuccess(res, { data: meetings });
});

exports.getById = catchAsync(async (req, res) => {
  const meeting = await meetingService.getById(req.params.id, req.user._id.toString());
  sendSuccess(res, { data: meeting });
});

exports.cancel = catchAsync(async (req, res) => {
  const meeting = await meetingService.cancel(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Meeting cancelled', data: meeting });
});

exports.start = catchAsync(async (req, res) => {
  const meeting = await meetingService.markOngoing(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Meeting started', data: meeting });
});

exports.complete = catchAsync(async (req, res) => {
  const meeting = await meetingService.markCompleted(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Meeting completed', data: meeting });
});